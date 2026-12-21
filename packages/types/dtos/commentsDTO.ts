export interface CommentDTO {
    id: string,
    page: number,
    content: string,
    createdAt: Date
}

export interface CreateCommentDTO {
    nodeId: string,
    // userId: string, // Will be added when users/commenter are added to comments table
    page: number,
    content: string,
    createdAt: Date,
    nodeVersion?: string,
    parentId?: string
}