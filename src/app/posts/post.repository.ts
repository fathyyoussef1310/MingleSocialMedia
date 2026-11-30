import {inject, injectable} from "tsyringe";
import {Post, postDocument} from "../../lib/models/post.model";
import { IPost } from "../../lib/interface/PostsInterface";
import { AbstractRepository } from "../abstract";
import {Tokens} from "../../lib/di/tokens";
import { createPostDto } from "../posts/dto/postDto";

@injectable()
export class PostRepository extends AbstractRepository<IPost> {
    constructor() {
        super(Post);
    }
    async createPost(userId:string , PostData:createPostDto):Promise<postDocument>{
        return Post.create({
            userId,...PostData
        })
    }
    async updatePost(postId:string , title:string , content:string , allowComments:boolean):Promise<postDocument | null>{
        return Post.findByIdAndUpdate(
            postId,
            { title, content, allowComments },
            { new: true, runValidators: true }
        );
    }
    async deletePost(postId:string):Promise<postDocument | null>{
        return Post.findByIdAndDelete(postId);
    }
    async getSinglePost(postId:string):Promise<postDocument | null>{
        return Post.findById(postId);
    }
    async getAllPosts():Promise<postDocument[]>{
        return Post.find({})
    }
}