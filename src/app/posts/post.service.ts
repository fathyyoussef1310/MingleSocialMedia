import {Types} from "mongoose";
import {inject, injectable} from "tsyringe";
import {Tokens} from "../../lib/di/tokens";
import {PostRepository} from "./post.repository";
import {AuthRepository} from "../auth/repository/auth.repository";
import {AppError} from "../../lib/error/AppError";
import {validateBody} from "../../lib/validation/validation";
import {createPostDto, updatePostDto, updatePostSchema,} from "../posts/dto/postDto";

@injectable()
export class PostService {
    constructor(
        @inject(Tokens.PostRepository) private readonly postRepo: PostRepository,
        @inject(Tokens.AuthRepository) private readonly authRepo: AuthRepository
    ) {
    }

    private async requireUserById(userId: string) {
        const user = await this.authRepo.findUserById(userId);
        if (!user) {
            throw new AppError("This user doesn't exist!", 404);
        }
        return user;
    }

    private ensureValidPostId(postId: string) {
        if (!Types.ObjectId.isValid(postId)) {
            throw new AppError("Invalid post ID", 400);
        }
    }

    private async throwPostNotFoundOrForbidden(postId: string,action: "update" | "delete"): Promise<never> {
        const existingPost = await this.postRepo.getSinglePost(postId);
        if (!existingPost) {
            throw new AppError("This post doesn't exist", 404);
        }
        throw new AppError(`You don't have authority to ${action} this post!`, 403);
    }

    async createPost(userId: string, postData: createPostDto) {
        await this.requireUserById(userId);
        return this.postRepo.createPost(userId, postData);
    }

    async updatePost(postId: string, userId: string, postData: updatePostDto) {
        this.ensureValidPostId(postId);
        const validatedData = validateBody(updatePostSchema, postData);
        await this.requireUserById(userId);

        const updates = Object.fromEntries(Object.entries(validatedData).filter(([, value]) => value !== undefined)) as updatePostDto;

        const updatedPost = await this.postRepo.updatePost(postId, userId, updates);
        if (!updatedPost) {
            await this.throwPostNotFoundOrForbidden(postId, "update");
        }

        return updatedPost;
    }

    async getPost(postId: string, userId: string) {
        this.ensureValidPostId(postId);
        await this.requireUserById(userId);

        const post = await this.postRepo.getSinglePost(postId);
        if (!post) {
            throw new AppError("This post doesn't exist", 404);
        }

        return post;
    }

    async getAllPosts(userId:string, page:number, limit:number) {
        await this.requireUserById(userId);
        return this.postRepo.getAllPosts(userId, page, limit);
    }

    async deletePost(postId: string, userId: string) {
        this.ensureValidPostId(postId);
        await this.requireUserById(userId);

        const deletedPost = await this.postRepo.deletePost(postId, userId);
        if (!deletedPost) {
            await this.throwPostNotFoundOrForbidden(postId, "delete");
        }

        return deletedPost;
    }
}