// Mongoose schema and model definition for the Post entity.

// Mongoose schema and model creators.
import { Schema, model } from "mongoose";

// Post domain interface.
import { IPost } from "../interface/PostsInterface";

// Post collection schema definition.
const postSchema = new Schema<IPost>({
    // Unique identifier for the post.
    id: {
        type: String,
        required: true,
    },

    // Reference to author user document.
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    // Post title between 3 and 100 characters.
    title: {
        type: String,
        required: true,
        minlength: 3,
        maxlength: 100,
    },

    // Post body between 3 and 1000 characters.
    content: {
        type: String,
        required: true,
        minlength: 3,
        maxlength: 1000,
    },

    // Aggregate count of comments.
    commentsCount: {
        type: Number,
        default: 0,
    },

    // Aggregate count of user reactions.
    reactionsCount: {
        type: Number,
        default: 0,
    },

    // Toggle allowing or disabling comments on this post.
    allowComments: {
        type: Boolean,
        default: true,
    },
});

// Compiled Mongoose model for posts collection.
export const Post = model<IPost>("Post", postSchema);
export default Post;
