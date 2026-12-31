import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import { ProjectService } from "./project.service";
import { Project } from "../common/entities/project.entity";
import { ProjectDto } from "@repo/types";

@Controller("projects")
export class ProjectController {
    constructor(
        private readonly projectService: ProjectService
    ) {}

    private createProjectDto(project: Project): ProjectDto {
        return {
            id: project.id,
            name: project.name,
            isArchived: project.isArchived,
            createdAt: project.createdAt.toISOString()
        };
    }

    /**
     * Retrieves projects the current user has access to.
     */
    @Get()
    async getAllProjects(
        @CurrentUser("id") userId: string
    ): Promise<ProjectDto[]> {
        const projects = await this.projectService.getAllProjects(userId);
        return projects.map((project) => this.createProjectDto(project));
    }

    /**
     * Retrieves a project by its ID.
     * @param id UUID of the project to retrieve.
     */
    @Get(":id")
    async getProjectById(
        @Param("id") id: string
    ): Promise<ProjectDto> {
        const project = await this.projectService.getProjectById(id);
        return this.createProjectDto(project);
    }

    /**
     * Creates a project.
     * @param name Name of the project to create.
     */
    @Post()
    async createProject(
        @Body("name") name: string
    ): Promise<ProjectDto> {
        const newProject = await this.projectService.createProject(name);
        return this.createProjectDto(newProject);
    }

    /**
     * Renames a project.
     * @param id UUID of the project to rename.
     * @param newName New name for the project.
     */
    @Patch(":id/rename")
    async renameProject(
        @Param("id") id: string,
        @Body("newName") newName: string
    ): Promise<ProjectDto> {
        const updatedProject = await this.projectService.updateProject(id, { name: newName });
        return this.createProjectDto(updatedProject);
    }

    /**
     * Updates a project's archived status.
     * @param id UUID of the project to update.
     * @param isArchived Whether the project is archived.
     */
    @Patch(":id/archive")
    async archiveProject(
        @Param("id") id: string,
        @Body("isArchived") isArchived: boolean
    ): Promise<ProjectDto> {
        // Will become more complex later once we add node statuses and other features
        const updatedProject = await this.projectService.updateProject(id, { isArchived: isArchived });
        return this.createProjectDto(updatedProject);
    }

    /**
     * Deletes a project.
     * @param id UUID of the project to delete.
     */
    @Delete(":id")
    async deleteProject(
        @Param("id") id: string
    ): Promise<void> {
        // TODO: Check if the project has no nodes before allowing deletion
        await this.projectService.removeProject(id);
    }
}