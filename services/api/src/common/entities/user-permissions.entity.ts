import { CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { User } from "./user.entity";
import { Project } from "./project.entity";

@Entity('user_permissions')
export class UserPermission {
    @PrimaryColumn('uuid', { name: 'user_id'})
    userId!: string

    @PrimaryColumn('uuid', { name: 'project_id'})
    projectId!: string

    @CreateDateColumn()
    grantedAt!: Date

    // TODO: This is where roles will go when we implement RBAC

    @ManyToOne(() => User, (user) => user.projectPermissions, {onDelete: 'CASCADE'})
    @JoinColumn({ name: 'user_id'})
    user!: User

    @ManyToOne(() => Project, (project) => project.userPermissions, {onDelete: "CASCADE"})
    @JoinColumn({name: "project_id"})
    project!: Project
}