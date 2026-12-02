import { z } from "zod";

export const updatePostSchema = z
    .object({
        title: z
            .string()
            .trim()
            .min(3, "Title must be at least 3 characters")
            .max(100, "Title must be at most 100 characters")
            .optional(),
        content: z
            .string()
            .trim()
            .min(3, "Content must be at least 3 characters")
            .max(1000, "Content must be at most 1000 characters")
            .optional(),
        allowComments: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some((v) => v !== undefined), {
        message: "At least one field (title, content, allowComments) must be provided",
    });

export interface createPostDto {
    title: string;
    content: string;
    allowComments?: boolean;
}

export interface updatePostDto {
    title?: string | undefined;
    content?: string | undefined;
    allowComments?: boolean | undefined;
}

export interface deletePostDto {
    id: string;
}