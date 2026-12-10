import {Schema, model, HydratedDocument} from "mongoose";
import { IComments } from "../interface/commentsInterFace";

export type commentDocument = HydratedDocument<IComments>;

const commentSchema = new Schema<IComments>({
    content: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId:{type: Schema.Types.ObjectId, ref: "User", required: true},
        createdAt: { type: Date, default: Date.now }
});

export const Comment = model<IComments>("Comment", commentSchema);