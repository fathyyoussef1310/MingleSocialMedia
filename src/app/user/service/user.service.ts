import { UserRepository} from "../repository/user.repository";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface";
import s3CloudProvider from "../../../lib/cloud/init";
import { AppError } from "../../../lib/error/AppError";
import {inject, injectable} from "tsyringe";
import {Tokens} from "../../../lib/di/tokens";
import {S3CloudProvider} from "../../../pkg/cloud/s3.cloud";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
@injectable()
export class UserService {
    constructor(
        @inject(Tokens.UserRepository) private readonly userRepo: UserRepository,
        @inject(Tokens.CloudProvider)private readonly cloudProvider: S3CloudProvider,
    ) {}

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
}