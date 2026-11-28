
import { inject, injectable } from "tsyringe";
import { Tokens } from "../../lib/di/tokens";
import { PostRepository, postRepository as defaultPostRepo } from "./post.repository";

@injectable()
export class PostService {
    constructor(@inject(Tokens.PostRepository) private readonly postRepo: PostRepository = defaultPostRepo) {}
}

export const postService = new PostService();
export default postService;

