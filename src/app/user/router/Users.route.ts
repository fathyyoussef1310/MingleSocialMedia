import { Router } from "express";
import authGuard from "../../../lib/Middleware/authGuard";
import { multerUploadSingle } from "../../../lib/media/Multer";
import container from "../../../lib/di/container";
import {Tokens} from "../../../lib/di/tokens";
import {UserController} from "../controller/user.controller";


const userController = container.resolve<UserController>(Tokens.UserController)
const userRouter = Router();

userRouter.post("/me/profile-image", authGuard, multerUploadSingle("image"), userController.uploadProfileImage);
userRouter.post("/me/get-PresignedUrl",authGuard,userController.generatePreSignedUrl);
userRouter.post("/friend-request/:friendId", authGuard, userController.createFriendRequest);
// userRouter.post("/friend-request/:requestId/accept", authGuard, userController.acceptFriendRequest);
// userRouter.delete("/friend-request/:requestId", authGuard, userController.rejectOrCancelFriendRequest);


export default userRouter;
