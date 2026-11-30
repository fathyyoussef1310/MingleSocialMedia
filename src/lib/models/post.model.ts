import {Schema, model, HydratedDocument} from "mongoose";
import { IPost } from "../interface/PostsInterface";


export  type postDocument = HydratedDocument<IPost>;

const postSchema = new Schema<IPost>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            minlength: 3,
            maxlength: 100,
        },
        content: {
            type: String,
            required: true,
            minlength: 3,
            maxlength: 1000,
        },
        commentsCount: {
            type: Number,
            default: 0,
        },
        reactionsCount: {
            type: Number,
            default: 0,
        },
        allowComments: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

export const Post = model<IPost>("Post", postSchema);
export default Post;
