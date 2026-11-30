import { Types } from "mongoose";

export interface IPost {
    content: string;
    title: string;
    userId: Types.ObjectId;
    commentsCount?: number;
    reactionsCount?: number;
    allowComments?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
