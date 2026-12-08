import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { Tokens } from "../../../lib/di/tokens";
import { CommentsRepository } from "../repository/comments.repository";
import { PostRepository } from "../../posts/post.repository";
import { AuthRepository } from "../../auth/repository/auth.repository";
import { AppError } from "../../../lib/error/AppError";
import { validateBody } from "../../../lib/validation/validation";
import { createCommentSchema, updateCommentSchema } from "../dto/comments.dto";

@injectable()
export class CommentsService {
    constructor(
        @inject(Tokens.CommentsRepository) private readonly commentsRepository: CommentsRepository,
        @inject(Tokens.PostRepository) private readonly postsRepository: PostRepository,
        @inject(Tokens.AuthRepository) private readonly authRepo: AuthRepository
    ) {}

    private ensureValidObjectId(id: string, label: string) {
        if (!Types.ObjectId.isValid(id)) {
            throw new AppError(`Invalid ${label} ID`, 400);
        }
    }

    private async requireUserById(userId: string) {
        this.ensureValidObjectId(userId, "user");
        const user = await this.authRepo.findUserById(userId);
        if (!user) {
            throw new AppError("This user doesn't exist!", 404);
        }
        return user;
    }

    private async requirePostById(postId: string) {
        this.ensureValidObjectId(postId, "post");
        const post = await this.postsRepository.getSinglePost(postId);
        if (!post) {
            throw new AppError("This post doesn't exist!", 404);
        }
        return post;
    }
    private async requireCommentById(commentId: string, postId: string, userId: string, action: "update" | "delete" = "delete") {
        this.ensureValidObjectId(commentId, "comment");
        const comment = await this.commentsRepository.getCommentByPostId(postId, commentId);
        if (!comment) {
            throw new AppError("This comment doesn't exist!", 404);
        }
        if (comment.userId.toString() !== userId) {
            throw new AppError(`You don't have permission to ${action} this comment!`, 403);
        }
        return comment;
    }
    async createComment(userId: string, postId: string, body: unknown) {
        const { content } = validateBody(createCommentSchema, body);
        const user = await this.requireUserById(userId);
        const post = await this.requirePostById(postId);

        if (post.allowComments === false) {
            throw new AppError("Comments are disabled for this post", 403);
        }

        const comment = await this.commentsRepository.createComment(userId, postId, content, user.userName);
        await this.postsRepository.incrementCommentsCount(postId, 1);
        return comment;
    }
    async deleteComment(commentId: string, postId: string, userId: string) {
        await this.requireUserById(userId);
        await this.requirePostById(postId);
        await this.requireCommentById(commentId, postId, userId, "delete");
        const deleted = await this.commentsRepository.deleteComment(commentId, postId, userId);
        if (!deleted) {
            throw new AppError("This comment doesn't exist!", 404);
        }
        await this.postsRepository.incrementCommentsCount(postId, -1);
        return deleted;
    }
    async updateComment(userId: string, postId: string, commentId: string, body: unknown) {
        const { content } = validateBody(updateCommentSchema, body);
        await this.requireUserById(userId);
        await this.requirePostById(postId);
        await this.requireCommentById(commentId, postId, userId, "update");

        const updatedComment = await this.commentsRepository.updateComment(commentId, postId, userId, { content });
        if (!updatedComment) {
            throw new AppError("This comment doesn't exist!", 404);
        }
        return updatedComment;
    }

}
