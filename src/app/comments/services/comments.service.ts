import { injectable } from "tsyringe";

@injectable()
export class CommentsService {
}

export const commentsService = new CommentsService();
export default commentsService;

