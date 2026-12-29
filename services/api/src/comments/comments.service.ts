import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Comment } from "../common/entities/comment.entity";
import { Repository } from "typeorm";
import type { CommentDTO, CreateCommentDTO } from "@repo/types";
import { VersionsService } from "../nodes/versions.service";

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly repository: Repository<Comment>,
    @Inject(VersionsService) private readonly versionsService: VersionsService,
  ) {}
  
  async buildThread(comment: Comment): Promise<CommentDTO[]> {
    const threadComments = await this.repository
      .createQueryBuilder("comment")
      .where("comment.node_id = :nodeId", { nodeId: comment.nodeId })
      .andWhere("comment.node_version = :nodeVersion", {
        nodeVersion: comment.nodeVersion,
      })
      .andWhere("comment.page = :page", { page: comment.page })
      .andWhere("(comment.id = :headId OR comment.parent_id = :headId)", {
        headId: comment.id,
      })
      .orderBy("comment.created_at", "ASC")
      .addOrderBy("comment.id", "ASC")
      .getMany();

    return threadComments.map((comment) => comment as CommentDTO);
  }
  
  async getThreadHeads(
    nodeId: string,
    nodeVersion?: string,
    page?: number,
  ): Promise<Comment[]> {
    const versionToQuery = nodeVersion ?? await this.versionsService.getCurrentNodeVersion(nodeId);
    const query = this.repository
      .createQueryBuilder("comment")
      .where("comment.node_id = :nodeId", { nodeId })
      .andWhere("comment.node_version = :nodeVersion", {
        nodeVersion: versionToQuery,
      })
      .andWhere("comment.parent_id IS NULL");

    if (page !== undefined) {
      query.andWhere("comment.page = :page", { page });
    }

    return query.orderBy("comment.created_at", "ASC").getMany();
  }

  async createComment(commentDto: CreateCommentDTO) {
    if(commentDto.content.length > 250)
      throw new BadRequestException("Comment length exceeds the 250 character limit");
    const nodeVersion =
      commentDto.nodeVersion ??
      (await this.versionsService.getCurrentNodeVersion(commentDto.nodeId));
    
    const comment = this.repository.create({ ...commentDto, nodeVersion });
    if (commentDto.parentId) {
      comment.parent = await this.repository.findOneByOrFail({
        id: commentDto.parentId,
      });
    }
    return await this.repository.save(comment);
  }

  async updateComment(id: string, content: string): Promise<CommentDTO | null> {
    const comment = await this.repository.findOneByOrFail({ id });
    if (!comment || content.length > 250) 
      throw new BadRequestException("Comment exceeds length or no longer exists");
    
    comment.content = content;
    const updatedComment = await this.repository.save(comment);
    return updatedComment as CommentDTO;
  }

  async deleteComment(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected != null && result.affected > 0;
  }

}