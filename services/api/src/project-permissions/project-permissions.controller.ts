import { Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { type ProjectPermissionParamsDto } from '@repo/types';
import { ProjectPermissionsService } from './project-permissions.service';

@Controller('projects/:projectId/users/:userId')
export class ProjectPermissionsController {
  constructor(
    private readonly projectPermissionsService: ProjectPermissionsService,
  ) {}

  @Put()
  @HttpCode(204)
  async grant(
    @Param() params: ProjectPermissionParamsDto,
  ): Promise<void> {
    await this.projectPermissionsService.grant(params.projectId, params.userId);
  }

  @Delete()
  @HttpCode(204)
  async revoke(
    @Param() params: ProjectPermissionParamsDto,
  ): Promise<void> {
    await this.projectPermissionsService.revoke(params.projectId, params.userId);
  }

  @Get()
  async hasPermission(
    @Param() params: ProjectPermissionParamsDto,
  ): Promise<{ hasPermission: boolean }> {
    return this.projectPermissionsService.hasPermission(
      params.projectId,
      params.userId,
    );
  }
}
