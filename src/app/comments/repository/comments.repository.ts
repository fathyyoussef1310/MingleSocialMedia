import { injectable } from "tsyringe";
import { AbstractRepository } from "../../abstract";
import { IComments } from "../../../lib/interface/commentsInterFace";
import { Comment, commentDocument } from "../../../lib/models/comment.model";
import { UpdateCommentDto } from "../dto/comments.dto";

@injectable()
export class CommentsRepository extends AbstractRepository<IComments> {
    constructor() {
        super(Comment);
    }

    async createComment(userId: string, postId: string, content: string, author: string): Promise<commentDocument> {
        return Comment.create({ userId, postId, content, author });
    }
    async getCommentByPostId(postId: string , commentId: string): Promise<commentDocument | null> {
        return Comment.findOne({ postId, _id:commentId });
    }

    async updateComment(commentId: string, postId: string, userId: string, updatedData: UpdateCommentDto): Promise<commentDocument | null> {
        return Comment.findOneAndUpdate(
            { _id: commentId, postId, userId },
            { $set: updatedData },
            { new: true, runValidators: true }
        );
    }


    async deleteComment(commentId: string , postId: string , userId: string): Promise<commentDocument | null> {
        return Comment.findOneAndDelete({ _id: commentId, postId, userId });
    }
}
