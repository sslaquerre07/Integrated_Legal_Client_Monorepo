import { ConflictException, Injectable } from "@nestjs/common";
import { Project } from "../common/entities/project.entity";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class ProjectService {
    constructor(
        @InjectRepository(Project)
        private readonly repository: Repository<Project>,
    ) {}

    async getAllProjects(): Promise<Project[]> {
        return this.repository.find();;
    }

    async getAllProjectsByUserId(userId: string): Promise<Project[]> {
        return this.repository
            .createQueryBuilder("project")
            .innerJoin(
                "project.userPermissions",
                "permission",
                "permission.userId = :userId",
                { userId },
            )
            .getMany();
    }

    async getProjectById(id: string): Promise<Project> {
        return this.repository.findOneByOrFail({ id });
    }

    async createProject(name: string): Promise<Project> {
        const project = this.repository.create({ name });
        return this.repository.save(project);
    }

    async updateProject(id: string, updateData: Partial<Project>): Promise<Project> {
        await this.repository.update(id, updateData);
        return this.repository.findOneByOrFail({ id });
    }

    async removeProject(id: string): Promise<void> {
        try {
            // The nodes.project_id foreign key prevents deleting projects that still have nodes.
            await this.repository.delete(id);
        } catch (_error) {
            throw new ConflictException(
                "Cannot delete a project that still contains nodes.",
            );
        }
    }
}