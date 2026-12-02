import { Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { Tokens } from "../../lib/di/tokens";
import { PostRepository } from "./post.repository";
import { AuthRepository } from "../auth/repository/auth.repository";
import { AppError } from "../../lib/error/AppError";
import { validateBody } from "../../lib/validation/validation";
import {
    createPostDto,
    updatePostDto,
    updatePostSchema,
} from "../posts/dto/postDto";

@injectable()
export class PostService {
    constructor(
        @inject(Tokens.PostRepository) private readonly postRepo: PostRepository,
        @inject(Tokens.AuthRepository) private readonly authRepo: AuthRepository
    ) {
    }

    private async requireUserById(userId: string) {
        const user = await this.authRepo.findUserById(userId);
        if (!user) {
            throw new AppError("This user doesn't exist!", 404);
        }
        return user;
    }

    async createPost(userId: string, postData: createPostDto) {
        const isUserExist = await this.authRepo.findUserById(userId);
        if (!isUserExist) {
            throw new AppError("This User Doesn't Exist", 404);
        }
        const post = await this.postRepo.createPost(userId, postData);
        return post;
    }
    async updatePost(postId: string, userId: string, postData: updatePostDto) {
    if (!Types.ObjectId.isValid(postId)) {
        throw new AppError("Invalid post ID", 400);
    }

    await this.requireUserById(userId);

    const isPostExist = await this.postRepo.getSinglePost(postId);
    if (!isPostExist) {
        throw new AppError("This post doesn't exist", 404);
    }

    if (isPostExist.userId.toString() !== userId) {
        throw new AppError("You don't have authority to update this post!", 403);
    }
    const validatedData = validateBody(updatePostSchema, postData);
    const updates = Object.fromEntries(
       Object.entries(validatedData).filter(([, value]) => value !== undefined)
   ) as updatePostDto;
return this.postRepo.updatePost(postId, userId, updates);
}
}