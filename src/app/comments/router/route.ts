import { Router } from "express";
import authGuard from "../../../lib/Middleware/authGuard";
import container from "../../../lib/di/container";
import { Tokens } from "../../../lib/di/tokens";
import { CommentsController } from "../controller/comments.controller";

const commentsController = container.resolve<CommentsController>(Tokens.CommentsController);
const commentsRouter = Router();

commentsRouter.post("/createcomment/:postId", authGuard, commentsController.createComment);
commentsRouter.delete('/delete-Comment/:postId/:commentId' , authGuard ,commentsController.deleteComment);

export default commentsRouter;
