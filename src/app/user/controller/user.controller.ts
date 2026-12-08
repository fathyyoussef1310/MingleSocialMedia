import { RequestHandler } from "express";
import { UserService } from "../service/user.service";
import { AppError } from "../../../lib/error/AppError";
import { inject, injectable } from "tsyringe";
import { Tokens } from "../../../lib/di/tokens";

@injectable()
export class UserController {
    constructor(@inject(Tokens.UserService) private readonly userService: UserService) {}

    private requireAuthUserId(req: Parameters<RequestHandler>[0]): string {
        const userId = req.user?.sub;
        if (!userId) {
            throw new AppError("Unauthorized", 401);
        }
        return userId;
    }

    private requireParam(req: Parameters<RequestHandler>[0], key: string, label: string): string {
        const value = req.params[key];
        if (typeof value !== "string" || !value) {
            throw new AppError(`${label} is required`, 400);
        }
        return value;
    }

    uploadProfileImage: RequestHandler = async (req, res, next) => {
        try {
            if (!req.file) throw new AppError("No image uploaded", 400);

            const userId = this.requireAuthUserId(req);

            const profileImage = await this.userService.uploadProfileImage(req.file, userId);
            res.status(200).json({
                success: true,
                message: "Profile image uploaded successfully",
                data: { profileImage },
            });
        } catch (e) {
            next(e);
        }
    };

    generatePreSignedUrl: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const { fileName, contentType } = req.body || {};
            if (!fileName || !contentType) {
                throw new AppError("fileName and contentType are required", 400);
            }
            const { url, key } = await this.userService.uploadPreSignedUrl(
                {
                    mimetype: contentType,
                    originalname: fileName,
                },
                userId
            );

            res.status(200).json({
                message: "Ok",
                body: url,
                key,
            });
        } catch (e) {
            next(e);
        }
    };

    createFriendRequest: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const friendId = this.requireParam(req, "friendId", "Friend ID");
            const friendRequest = await this.userService.createFriendRequest(userId, friendId);
            res.status(201).json({
                success: true,
                message: "Friend request sent successfully",
                data: friendRequest,
            });
        } catch (e) {
            next(e);
        }
    };

    // acceptFriendRequest: RequestHandler = async (req, res, next) => {
    //     try {
    //         const userId = this.requireAuthUserId(req);
    //         const requestId = this.requireParam(req, "requestId", "Request ID");
    //         await this.userService.acceptFriendRequest(userId, requestId);
    //         res.status(200).json({
    //             success: true,
    //             message: "Friend request accepted successfully",
    //         });
    //     } catch (e) {
    //         next(e);
    //     }
    // };

    // rejectOrCancelFriendRequest: RequestHandler = async (req, res, next) => {
    //     try {
    //         const userId = this.requireAuthUserId(req);
    //         const requestId = this.requireParam(req, "requestId", "Request ID");
    //         await this.userService.rejectOrCancelFriendRequest(userId, requestId);
    //         res.status(200).json({
    //             success: true,
    //             message: "Friend request removed successfully",
    //         });
    //     } catch (e) {
    //         next(e);
    //     }
    // };
}
