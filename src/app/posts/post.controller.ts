
import { inject, injectable } from "tsyringe";
import { Tokens } from "../../lib/di/tokens";
import { PostService } from "./post.service";

@injectable()
export class PostController {
    constructor(@inject(Tokens.PostService) private readonly postService?: PostService) {}
}

export const postController = new PostController();
export default postController;

