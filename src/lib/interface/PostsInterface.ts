// TypeScript interface contract defining the Post domain entity structure.

// Mongoose Types reference for MongoDB ObjectIds.
import { Types } from "mongoose";

// Domain model representing a user post.
export interface IPost {
    // Post body content.
    content: string | String;

    // Post title.
    title: string | String;

    // Optional identifier.
    id?: number | Number | string;

    // User ID referencing post author.
    userId: Types.ObjectId;

    // Total count of comments.
    commentsCount?: number | Number;

    // Total count of reactions.
    reactionsCount?: number | Number;

    // Privacy toggle allowing or disabling comments.
    allowComments?: boolean | Boolean;
}
