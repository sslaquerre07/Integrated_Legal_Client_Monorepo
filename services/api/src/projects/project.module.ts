import { Module } from "@nestjs/common";
import { ProjectController } from "./project.controller";
import { ProjectService } from "./project.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Project } from "../common/entities/project.entity";
import { ProjectPermissionsService } from "../project-permissions/project-permissions.service";

@Module({
  imports: [TypeOrmModule.forFeature([Project])],
  controllers: [ProjectController],
  providers: [ProjectService, ProjectPermissionsService],
  exports: [ProjectService],
})
export class ProjectModule {}