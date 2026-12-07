import { Types } from "mongoose";

export interface IComments {
    content: string;
    author: string;
    postId: Types.ObjectId;
    userId: Types.ObjectId;
    createdAt?: Date;
}
