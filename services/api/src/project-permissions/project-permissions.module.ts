import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../common/entities/project.entity';
import { User } from '../common/entities/user.entity';
import { UserPermission } from '../common/entities/user-permissions.entity';
import { ProjectPermissionsController } from './project-permissions.controller';
import { ProjectPermissionsService } from './project-permissions.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserPermission, Project, User])],
  controllers: [ProjectPermissionsController],
  providers: [ProjectPermissionsService],
  exports: [ProjectPermissionsService],
})
export class ProjectPermissionsModule {}
