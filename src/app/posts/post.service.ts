import { inject, injectable } from "tsyringe";
import { Tokens } from "../../lib/di/tokens";
import {PostRepository} from "./post.repository";
import { AuthRepository } from "../auth/repository/auth.repository";
import { AppError } from "../../lib/error/AppError";
import { createPostDto } from "../posts/dto/postDto";
@injectable()
export class PostService {
    constructor(@inject(Tokens.PostRepository) private readonly postRepo: PostRepository ,
     @inject(Tokens.AuthRepository) private readonly authRepo:AuthRepository) {}
    async createPost(userId:string , postData:createPostDto){
        const isUserExist = await this.authRepo.findUserById(userId)
        if(!isUserExist){
            throw new AppError("This User Doesn't Exist" , 404)
        }
        const post = await this.postRepo.createPost(userId , postData)
        return post;

    }
}