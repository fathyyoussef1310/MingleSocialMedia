import { Types } from "mongoose";
export interface IFriendList {
    userId: string | Types.ObjectId;
    friendIds: (string | Types.ObjectId)[];
    createdAt: Date;
    updatedAt?: Date;
}