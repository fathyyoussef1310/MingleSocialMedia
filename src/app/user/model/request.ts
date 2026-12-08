import { Schema, model } from "mongoose";
import { IFriendRequest } from "../../../lib/interface/IFriendRequest";

const schema = new Schema<IFriendRequest>(
    {
        senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    {
        timestamps: true,
    }
);

schema.index({ senderId: 1, receiverId: 1 }, { unique: true });

export const FriendRequestModel = model<IFriendRequest>("FriendRequest", schema);