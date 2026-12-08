import { Schema, model } from "mongoose";
import { IFriendList } from "../../../lib/interface/IFriendList";

const schema = new Schema<IFriendList>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        friendIds: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    },
    {
        timestamps: true,
    }
);

export const FriendListModel = model<IFriendList>("FriendList", schema);