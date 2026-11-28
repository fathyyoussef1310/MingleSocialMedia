import { injectable } from "tsyringe";

@injectable()
export class CommentsController {
}

export const commentsController = new CommentsController();
export default commentsController;

