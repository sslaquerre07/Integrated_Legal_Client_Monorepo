import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../common/entities/project.entity';
import { User } from '../common/entities/user.entity';
import { UserPermission } from '../common/entities/user-permissions.entity';
import { type ProjectPermissionUserDto } from '@repo/types';

@Injectable()
export class ProjectPermissionsService {
  constructor(
    @InjectRepository(UserPermission)
    private readonly permissionsRepository: Repository<UserPermission>,
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async grant(projectId: string, userId: string): Promise<void> {
    await this.requireProjectAndUser(projectId, userId);

    const existingPermission = await this.permissionsRepository.findOneBy({
      projectId,
      userId,
    });
    if (existingPermission) return;

    await this.permissionsRepository.save(
      this.permissionsRepository.create({ projectId, userId }),
    );
  }

  async revoke(projectId: string, userId: string): Promise<void> {
    await this.requireProjectAndUser(projectId, userId);
    await this.permissionsRepository.delete({ projectId, userId });
  }

  async hasPermission(
    projectId: string,
    userId: string,
  ): Promise<{ hasPermission: boolean }> {
    await this.requireProjectAndUser(projectId, userId);

    const permission = await this.permissionsRepository.findOneBy({
      projectId,
      userId,
    });
    return { hasPermission: permission !== null };
  }

  async getPermissions(
    projectId: string,
  ): Promise<ProjectPermissionUserDto[]> {
    await this.projectsRepository.findOneByOrFail({ id: projectId });

    const permissions = await this.permissionsRepository.find({
      where: { projectId },
      relations: { user: true },
    });

    return permissions.map(({ user }) => ({
      id: user.id,
      email: user.email,
    }));
  }

  private async requireProjectAndUser(
    projectId: string,
    userId: string,
  ): Promise<[Project, User]> {
    return Promise.all([
      await this.projectsRepository.findOneByOrFail({ id: projectId }),
      await this.usersRepository.findOneByOrFail({ id: userId })
    ]);
  }
}
