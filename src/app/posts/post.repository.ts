import { injectable } from "tsyringe";
import { Post, postDocument } from "../../lib/models/post.model";
import { IPost } from "../../lib/interface/PostsInterface";
import { AbstractRepository } from "../abstract";
import { createPostDto, updatePostDto } from "../posts/dto/postDto";

@injectable()
export class PostRepository extends AbstractRepository<IPost> {
    constructor() {
        super(Post);
    }

    async createPost(userId: string, postData: createPostDto): Promise<postDocument> {
        return Post.create({
            userId,
            ...postData,
        });
    }

    async updatePost(postId: string, userId: string, postData: updatePostDto): Promise<postDocument | null> {
        return Post.findOneAndUpdate(
            { _id: postId, userId },
            { $set: postData },
            { new: true, runValidators: true }
        );
    }

    async deletePost(postId: string, userId: string): Promise<postDocument | null> {
        return Post.findOneAndDelete({ _id: postId, userId });
    }

    async getSinglePost(postId: string): Promise<postDocument | null> {
        return Post.findById(postId);
    }

    async incrementCommentsCount(postId: string, count = 1): Promise<postDocument | null> {
        return Post.findByIdAndUpdate(postId, { $inc: { commentsCount: count } }, { new: true });
    }
    async getAllPosts(userId: string, page: number, limit: number) {
        let skip = (page - 1 ) * limit ;
        return Post.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit);
    }
}