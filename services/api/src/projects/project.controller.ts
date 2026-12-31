import { Body, Controller, Delete, ForbiddenException, Get, Param, Patch, Post, UnauthorizedException } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import { ProjectService } from "./project.service";
import { ProjectPermissionsService } from "../project-permissions/project-permissions.service";
import { Project } from "../common/entities/project.entity";
import { ProjectDto } from "@repo/types";

@Controller("projects")
export class ProjectController {
    constructor(
        private readonly projectService: ProjectService,
        private readonly projectPermissionsService: ProjectPermissionsService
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
        @CurrentUser("id") userId: string,
        @CurrentUser("isAdmin") isAdmin: boolean
    ): Promise<ProjectDto[]> {
        if (isAdmin) {
            const projects = await this.projectService.getAllProjects();
            return projects.map((project) => this.createProjectDto(project));
        }
        else {
            const projects = await this.projectService.getAllProjectsByUserId(userId);
            return projects.map((project) => this.createProjectDto(project));
        }
    }

    /**
     * Retrieves a project by its ID.
     * @param id UUID of the project to retrieve.
     */
    @Get(":id")
    async getProjectById(
        @Param("id") projectId: string,
        @CurrentUser("id") userId: string,
        @CurrentUser("isAdmin") isAdmin: boolean
    ): Promise<ProjectDto> {
        if (!(await this.projectPermissionsService.hasPermission(projectId, userId)).hasPermission && !isAdmin) {
            throw new UnauthorizedException("You do not have permission to access this project.");
        }
        const project = await this.projectService.getProjectById(projectId);
        return this.createProjectDto(project);
    }

    /**
     * Creates a project.
     * @param name Name of the project to create.
     */
    @Post()
    async createProject(
        @Body("name") name: string,
        @CurrentUser("id") userId: string,
        @CurrentUser("isAdmin") isAdmin: boolean
    ): Promise<ProjectDto> {
        if (!isAdmin) {
            throw new ForbiddenException("Only admins can create projects.");
        }
        const newProject = await this.projectService.createProject(name);
        this.projectPermissionsService.grant(newProject.id, userId); // Grant the creator permission to the new project
        return this.createProjectDto(newProject);
    }

    /**
     * Renames a project.
     * @param id UUID of the project to rename.
     * @param newName New name for the project.
     */
    @Patch(":id/rename")
    async renameProject(
        @Param("id") projectId: string,
        @Body("newName") newName: string,
        @CurrentUser("id") userId: string
    ): Promise<ProjectDto> {
        if (!(await this.projectPermissionsService.hasPermission(projectId, userId)).hasPermission) {
            throw new UnauthorizedException("You do not have permission to access this project.");
        }
        const updatedProject = await this.projectService.updateProject(projectId, { name: newName });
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
        @Body("isArchived") isArchived: boolean,
        @CurrentUser("isAdmin") isAdmin: boolean
    ): Promise<ProjectDto> {
        if (!isAdmin) {
            throw new ForbiddenException("Only admins can create projects.");
        }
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
        @Param("id") id: string,
        @CurrentUser("isAdmin") isAdmin: boolean
    ): Promise<void> {
        if (!isAdmin) {
            throw new ForbiddenException("Only admins can create projects.");
        }
        // TODO: Check if the project has no nodes before allowing deletion
        await this.projectService.removeProject(id);
    }
}