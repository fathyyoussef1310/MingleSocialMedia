import { Router } from "express";
import authRoutes from "./app/auth/router/auth.router";
import userRoutes from "./app/user/router/Users.route";
import postRoutes from "./app/posts/Posts.route";

const router = Router();
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/posts", postRoutes);

export { router };
