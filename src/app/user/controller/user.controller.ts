import { RequestHandler } from "express";
import {UserService } from "../service/user.service";
import { AppError } from "../../../lib/error/AppError";
import {inject, injectable} from "tsyringe";
import {Tokens} from "../../../lib/di/tokens";
@injectable()
export class UserController {
    constructor(@inject(Tokens.UserService)private readonly userService: UserService) {}
    uploadProfileImage: RequestHandler = async (req, res, next) => {
        try {
            if (!req.file) throw new AppError("No image uploaded", 400);

            const userId = req.user?.sub;
            if (!userId) throw new AppError("Unauthorized", 401);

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
            const userId = req.user?.sub;
            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }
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

}