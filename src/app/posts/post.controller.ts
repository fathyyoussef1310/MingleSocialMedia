import { inject, injectable } from "tsyringe";
import { RequestHandler } from "express";
import { Tokens } from "../../lib/di/tokens";
import { AppError } from "../../lib/error/AppError";
import { PostService } from "./post.service";

@injectable()
export class PostController {
    constructor(
        @inject(Tokens.PostService) private readonly postService: PostService
    ) {}

    private requireAuthUserId(req: Parameters<RequestHandler>[0]): string {
        const userId = req.user?.sub;
        if (!userId) {
            throw new AppError("Unauthorized", 401);
        }
        return userId;
    }

    private requirePostIdParam(req: Parameters<RequestHandler>[0]): string {
        const { postId } = req.params;
        if (typeof postId !== "string" || !postId) {
            throw new AppError("Post ID is required", 400);
        }
        return postId;
    }

    createPost: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const post = await this.postService.createPost(userId, req.body);
            res.status(201).json({
                status: 201,
                message: "Post created successfully",
                data: post,
            });
        } catch (e) {
            next(e);
        }
    };
    deletePost: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const postId = this.requirePostIdParam(req);
            const deletedPost = await this.postService.deletePost(postId, userId);
            res.status(200).json({
                status: 200,
                message: "Post deleted successfully",
                data: deletedPost,
            });
        } catch (e) {
            next(e);
        }
    };

    updatePost: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const postId = this.requirePostIdParam(req);
            const post = await this.postService.updatePost(postId, userId, req.body);
            res.status(200).json({
                status: 200,
                message: "Post updated successfully",
                data: post,
            });
        } catch (e) {
            next(e);
        }
    };

    getPost: RequestHandler = async (req, res, next) => {
        try {
            const postId = this.requirePostIdParam(req);
            const userId = this.requireAuthUserId(req);
            const post = await this.postService.getPost(postId, userId);
            res.status(200).json({
                status: 200,
                message: "Post retrieved successfully",
                data: post,
            });
        } catch (e) {
            next(e);
        }
    };

    getAllPosts: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            let page = req.query.page ? Number(req.query.page) : 1;
            let limit = req.query.limit ? Number(req.query.limit) : 20;
            page = Math.max(1, Number.isFinite(page) ? page : 1);
            limit = Math.max(1, Number.isFinite(limit) ? limit : 20);
            const posts = await this.postService.getAllPosts(userId, page, limit);
            res.status(200).json({
                status: 200,
                message: "Posts retrieved successfully",
                data: posts,
            });
        } catch (e) {
            next(e);
        }
    };
}

