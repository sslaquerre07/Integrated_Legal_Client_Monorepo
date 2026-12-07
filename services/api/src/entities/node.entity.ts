import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Project } from './project.entity';
import { Version } from './version.entity';

@Entity('nodes')
export class ItemNode {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ name: 'is_folder', type: 'boolean' })
  isFolder!: boolean;

  @ManyToOne(() => Project, (project) => project.nodes, { nullable: false })
  @JoinColumn({ name: 'project_id' })
  project!: Project;

  @ManyToOne(() => ItemNode, (node) => node.children, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parent_id' })
  parent!: ItemNode | null;

  @OneToMany(() => ItemNode, (node) => node.parent)
  children!: ItemNode[];

  @OneToMany(() => Version, (version) => version.node)
  versions!: Version[];
}