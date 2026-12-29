import { Module } from "@nestjs/common";
import { Comment } from "../common/entities/comment.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommentsController } from "./comments.controller";
import { CommentsService } from "./comments.service";
import { NodesModule } from "../nodes/nodes.module";

@Module({
  imports: [TypeOrmModule.forFeature([Comment]), NodesModule],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}