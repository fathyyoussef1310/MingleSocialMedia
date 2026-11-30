export interface createPostDto {
    title: string;
    content: string;
    allowComments?: boolean;
}

export interface updatePostDto {
    title?: string;
    content?: string;
    allowComments?: boolean;
}

export interface deletePostDto {
    id: string;
}