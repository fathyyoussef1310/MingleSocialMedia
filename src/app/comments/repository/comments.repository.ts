import { injectable } from "tsyringe";

@injectable()
export class CommentsRepository {
}

export const commentsRepository = new CommentsRepository();
export default commentsRepository;

