import { Router } from "express";
import authRoutes from "./app/auth/router/route";
import userRoutes from "./app/user/router/route";

const router = Router();
router.use("/auth", authRoutes);
router.use("/users", userRoutes);

export { router };
