
import { inject, injectable } from "tsyringe";
import { Tokens } from "../../lib/di/tokens";
import { PostService } from "./post.service";
import { Request , Response , NextFunction, RequestHandler } from "express";
import { postDocument } from "../../lib/models/post.model";

@injectable()
export class PostController {
    constructor(@inject(Tokens.PostService) private readonly postService?: PostService) {}

createPost:RequestHandler = async (req, res, next) => {
    try {
        const { title, content, allowComments } = req.body;
        const userId = req.user!.sub;
        const post = await this.postService?.createPost(userId as string ,{title,content,allowComments});
        res.status(201).json({
            status : 201 ,
            message : "Post created successfully" ,
            data:post       
        }) 
    } catch (e) {
        next(e);
    }
};

}

