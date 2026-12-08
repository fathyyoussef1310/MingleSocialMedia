import { Schema, model } from "mongoose";
import { IBlockList } from "../../../lib/interface/blocList";

const schema = new Schema<IBlockList>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        blockedUserIds: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    },
    {
        timestamps: true,
    }
);

export const BlockListModel = model<IBlockList>("BlockList", schema);