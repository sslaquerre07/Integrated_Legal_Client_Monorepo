import { Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import {
  type ProjectPermissionParamsDto,
  type ProjectPermissionUserDto,
} from '@repo/types';
import { ProjectPermissionsService } from './project-permissions.service';

@Controller('projects/:projectId/users')
export class ProjectPermissionsController {
  constructor(
    private readonly projectPermissionsService: ProjectPermissionsService,
  ) {}

  @Get()
  async getPermissions(
    @Param('projectId') projectId: string,
  ): Promise<ProjectPermissionUserDto[]> {
    return this.projectPermissionsService.getPermissions(projectId);
  }

  @Put(':userId')
  @HttpCode(204)
  async grant(
    @Param() params: ProjectPermissionParamsDto,
  ): Promise<void> {
    await this.projectPermissionsService.grant(params.projectId, params.userId);
  }

  @Delete(':userId')
  @HttpCode(204)
  async revoke(
    @Param() params: ProjectPermissionParamsDto,
  ): Promise<void> {
    await this.projectPermissionsService.revoke(params.projectId, params.userId);
  }

  @Get(':userId')
  async hasPermission(
    @Param() params: ProjectPermissionParamsDto,
  ): Promise<{ hasPermission: boolean }> {
    return this.projectPermissionsService.hasPermission(
      params.projectId,
      params.userId,
    );
  }
}
