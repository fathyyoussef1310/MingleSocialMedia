import { inject, injectable } from "tsyringe";
import { RequestHandler } from "express";
import { Tokens } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/AppError";
import { CommentsService } from "../services/comments.service";

@injectable()
export class CommentsController {
    constructor(
        @inject(Tokens.CommentsService) private readonly commentsService: CommentsService
    ) {}
    //// Ahmed Shoura Concept Don't Repeat yourSelf 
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

    private requireCommentIdParam(req: Parameters<RequestHandler>[0]): string {
        const { commentId } = req.params;
        if (typeof commentId !== "string" || !commentId) {
            throw new AppError("Comment ID is required", 400);
        }
        return commentId;
    }

    createComment: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const postId = this.requirePostIdParam(req);
            const createdComment = await this.commentsService.createComment(userId, postId, req.body);
            res.status(201).json({
                status: 201,
                message: "Comment created successfully",
                data: createdComment,
            });
        } catch (error) {
            next(error);
        }
    };

    deleteComment: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const postId = this.requirePostIdParam(req);
            const commentId = this.requireCommentIdParam(req);
            await this.commentsService.deleteComment(commentId, postId, userId);
            res.status(200).json({
                status: 200,
                message: "Comment deleted successfully",
            });
        }catch (error) {
            next(error);
        }
    }

    updateComment: RequestHandler = async (req, res, next) => {
        try {
            const userId = this.requireAuthUserId(req);
            const postId = this.requirePostIdParam(req);
            const commentId = this.requireCommentIdParam(req);
            const updatedComment = await this.commentsService.updateComment(userId, postId, commentId, req.body);
            res.status(200).json({
                status: 200,
                message: "Comment updated successfully",
                data: updatedComment,
            });
        } catch (error) {
            next(error);
        }
    };
}
