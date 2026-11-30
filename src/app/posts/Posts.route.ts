import { Router } from "express";
import authGuard from "../../lib/Middleware/authGuard";
import { container } from "tsyringe";
import { PostController } from "./post.controller";
import { Tokens } from "../../lib/di/tokens";

const postController= container.resolve<PostController>(Tokens.PostController)
const postRouter = Router();

postRouter.post("/createPost" , authGuard , postController.createPost)

export default postRouter;
