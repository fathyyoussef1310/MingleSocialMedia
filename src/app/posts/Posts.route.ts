import { Router } from "express";
import authGuard from "../../lib/Middleware/authGuard";
import container from "../../lib/di/container";
import { PostController } from "./post.controller";
import { Tokens } from "../../lib/di/tokens";

const postController = container.resolve<PostController>(Tokens.PostController);
const postRouter = Router();

postRouter.post("/createPost", authGuard, postController.createPost);
postRouter.get("/", authGuard, postController.getAllPosts);
postRouter.get("/:postId", authGuard, postController.getPost);
postRouter.patch("/:postId", authGuard, postController.updatePost);
postRouter.delete("/:postId", authGuard, postController.deletePost);

export default postRouter;
