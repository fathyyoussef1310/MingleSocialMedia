import {Types} from "mongoose";
export interface IBlockList {
    userId: string | Types.ObjectId;
    blockedUserIds: (string | Types.ObjectId)[];
    createdAt: Date;
    updatedAt?: Date;
}