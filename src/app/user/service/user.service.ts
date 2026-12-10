import { UserRepository } from "../repository/user.repository";
import { FriendRequestRepository } from "../repository/friend-RequestRepository";
import { FriendListRepository } from "../repository/friendList.repository";
import { BlockListRepository } from "../repository/block-list.repo";
import { AppError } from "../../../lib/error/AppError";
import { inject, injectable } from "tsyringe";
import { Tokens } from "../../../lib/di/tokens";
import { S3CloudProvider } from "../../../pkg/cloud/s3.cloud";
import { isValidObjectId } from "mongoose";
import { AuthRepository } from "../../auth/repository/auth.repository";
import RedisCacheProvider from "../../../pkg/cache/redis";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
@injectable()
export class UserService {
    constructor(
        @inject(Tokens.CacheProvider) private readonly  cacheProvider:RedisCacheProvider,
        @inject(Tokens.AuthRepository) private readonly authRepo:AuthRepository,
        @inject(Tokens.UserRepository) private readonly userRepo: UserRepository,
        @inject(Tokens.CloudProvider) private readonly cloudProvider: S3CloudProvider,
        @inject(Tokens.FriendRequestRepository) private readonly friendRequestRepo: FriendRequestRepository,
        @inject(Tokens.FriendListRepository) private readonly friendListRepo: FriendListRepository,
        @inject(Tokens.BlockListRepository) private readonly blockListRepo: BlockListRepository,
    ) {}
    //// this from AntiGravity and from what i undersatnd we can call it ((Aith Guard)) who validate params id Types from any differnt requests
    private ensureValidId(id: string, label: string) {
        if (!isValidObjectId(id)) {
            throw new AppError(`Invalid ${label}`, 400);
        }
    }

    private async userExist(userId: string, label = "user ID") {
        this.ensureValidId(userId, label);
        const user = await this.userRepo.findUserById(userId);
        if (!user) {
            throw new AppError("There's no user with this ID", 404);
        }
        return user;
    }

    private async friendRequestExist(userId: string, friendId: string) {
        this.ensureValidId(userId, "user ID");
        this.ensureValidId(friendId, "friend ID");
        const friendRequest = await this.friendRequestRepo.findBetweenUsers(userId, friendId);
        if (friendRequest) {
            throw new AppError("There's a friend request already", 409);
        }
    }

    private async getFriendRequestById(requestId: string) {
        this.ensureValidId(requestId, "request ID");
        const friendRequest = await this.friendRequestRepo.findById(requestId);
        if (!friendRequest) {
            throw new AppError("Friend request not found", 404);
        }
        return friendRequest;
    }

    private async areAlreadyFriends(userId: string, friendId: string) {
        const key = `friends:${userId}`;
        const isFriend = await this.cacheProvider.sIsMember(key , friendId)
        if (isFriend){
            throw new AppError("You are already friends" , 409 )
        }
        this.ensureValidId(userId, "user ID");
        this.ensureValidId(friendId, "friend ID");
        const isFriends = await this.friendListRepo.areFriends(userId, friendId);
        if (isFriends) {
            throw new AppError("You are already friends", 409);
        }
    }

    private async isblockedUser(userId: string, receiverId: string) {
        this.ensureValidId(userId, "user ID");
        this.ensureValidId(receiverId, "receiver ID");
        const isBlocked = await this.blockListRepo.isBlockedBetween(userId, receiverId);
        if (isBlocked) {
            throw new AppError("One of you blocked the other", 403);
        }
    }
    async uploadProfileImage(file: Express.Multer.File, userId: string) {
        if (!file) throw new AppError("No file provided", 400);
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            throw new AppError("Unsupported image type. Allowed: JPEG, PNG, WebP", 400);
        }
        if (file.size > MAX_SIZE_BYTES) {
            throw new AppError("Image too large (max 5MB)", 400);
        }

        const user = await this.userRepo.findUserById(userId);
        if (!user) throw new AppError("User not found", 404);

        const uploaded = await this.cloudProvider.uploadFile(file, userId);
        const updatedUser = await this.userRepo.updateUserById(userId, {
            profileImage: uploaded,
        });
        if (!updatedUser) throw new AppError("User not found", 404);
        return updatedUser.profileImage;
    }
    async uploadPreSignedUrl(file: Partial<Express.Multer.File>, userId: string) {
        const { url, key } = await this.cloudProvider.generatePreSignedUrl(file, userId);
        const updatedUser = await this.userRepo.updateUserById(userId, {
            profileImage: key,
        });
        if (!updatedUser) throw new AppError("User not found", 404);

        return { url, key };
    }

 
    async createFriendRequest(userId: string, friendId: string) {
    if (userId === friendId) {
        throw new AppError("You cannot send a friend request to yourself", 400);
    }
    await this.userExist(userId);
    await this.userExist(friendId);
    await this.isblockedUser(userId, friendId);
    await this.friendRequestExist(userId, friendId);
    await this.areAlreadyFriends(userId, friendId);
    return this.friendRequestRepo.createRequest(userId, friendId); 
}

    async acceptFriendRequest(userId: string, requestId:string) {
        const friendRequest = await this.getFriendRequestById(requestId);
        const senderId = friendRequest.senderId.toString();
        await this.userExist(senderId, "sender ID");
        await this.isblockedUser(userId, senderId);
        await this.areAlreadyFriends(userId, senderId);        
        await Promise.all([
            this.friendListRepo.addFriend(userId, senderId),
            this.friendListRepo.addFriend(senderId, userId),
            this.friendRequestRepo.deleteById(requestId),
        ]);
    }

    async rejectOrCancelFriendRequest(userId: string, requestId: string) {}
}