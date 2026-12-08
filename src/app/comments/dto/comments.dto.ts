import { z } from "zod";

export const createCommentSchema = z.object({
    content: z.string().trim().min(1, "Comment content cannot be empty").max(1000, "Comment content must be at most 1000 characters"),
});
export const updateCommentSchema = z.object({
    content: z.string().trim().min(1, "Comment content cannot be empty").max(1000, "Comment content must be at most 1000 characters"),
});

export type CreateCommentDto = z.infer<typeof createCommentSchema>;
export type UpdateCommentDto = z.infer<typeof updateCommentSchema>;
