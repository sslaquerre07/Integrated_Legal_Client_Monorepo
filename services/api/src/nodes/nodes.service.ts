// app/api/nodes/nodes.service.ts
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ItemNode } from "../common/entities/node.entity";
import {
  AncestorNodeDto,
  CreateNodeDto,
  FolderStructureDto,
  NodeDto,
  SnakeCaseKeys,
  TreeNodeDto,
} from "@repo/types";
import { ProjectService } from "../projects/project.service";

@Injectable()
export class NodesService {
  constructor(
    @InjectRepository(ItemNode) private readonly repository: Repository<ItemNode>,
    @Inject(ProjectService) private readonly projectsService: ProjectService,
  ) {}

  // Private helper functions
  private normalizeTree(
    nodes: SnakeCaseKeys<NodeDto>[],
  ): Partial<FolderStructureDto> {
    const tree: TreeNodeDto[] = [];
    const structuralMap = new Map<string, TreeNodeDto>();
    const entities: Record<string, NodeDto> = {};

    nodes.forEach((node) => {
      entities[node.id] = <NodeDto>{
        id: node.id,
        name: node.name,
        isFolder: node.is_folder,
        parentId: node.parent_id,
      };
      structuralMap.set(node.id, {
        id: node.id,
        children: node.is_folder ? [] : null,
      });
    });
    nodes.forEach((node) => {
      if (structuralMap.has(node.id)) {
        const structuralNode = structuralMap.get(node.id)!;
        if (node.parent_id && structuralMap.has(node.parent_id)) {
          const parentNode = entities[node.parent_id];
          const structuralParentNode = structuralMap.get(node.parent_id)!;
          if (parentNode.isFolder) {
            structuralParentNode.children!.push(structuralNode);
          }
        } else {
          tree.push(structuralNode);
        }
      }
    });

    return { tree, entities };
  }

  async getNodeById(id: string, projectId?: string) {
    const node = await this.repository.findOne({
      where: projectId ? { id, project: { id: projectId } } : { id },
      relations: { project: true },
    });
    if (!node) {
      throw new NotFoundException("Node not found.");
    }
    return node;
  }

  async getFolderStructure(depth: number = 3, projectId: string, rootId?: string) {
    const query = `
      WITH RECURSIVE node_tree AS (
        SELECT id, name, is_folder, parent_id, 1 AS level
        FROM nodes
        WHERE ($2::uuid IS NULL AND parent_id IS NULL AND project_id = $3::uuid)
           OR (id = $2::uuid AND project_id = $3::uuid)

        UNION ALL

        SELECT n.id, n.name, n.is_folder, n.parent_id, nt.level + 1
        FROM nodes n
        INNER JOIN node_tree nt ON n.parent_id = nt.id
        WHERE nt.level < $1 AND n.project_id = $3::uuid
      )
      SELECT * FROM node_tree ORDER BY level, name;
    `;
    const nodes = await this.repository.query(query, [depth, rootId ?? null, projectId]);
    return this.normalizeTree(nodes);
  }

  async getPath(rootId?: string) {
    const query = `
      WITH RECURSIVE node_path AS (
        SELECT id, name, parent_id, 1 AS level
        FROM nodes
        WHERE id = $1::uuid

        UNION ALL

        SELECT n.id, n.name, n.parent_id, np.level + 1
        FROM nodes n
        INNER JOIN node_path np ON n.id = np.parent_id
      )
      SELECT * FROM node_path ORDER BY level DESC;
    `;

    return await this.repository.query<AncestorNodeDto[]>(query, [
      rootId ?? null,
    ]);
  }

  async createNode(nodeDto: CreateNodeDto) {
    const node = this.repository.create(nodeDto);
    if (nodeDto.parentId) {
      const parentNode = await this.getNodeById(nodeDto.parentId);
      if (!parentNode.isFolder) {
        throw new ConflictException("Cannot add a node to a file.");
      }
      if (parentNode.project.id !== nodeDto.projectId) {
        throw new ConflictException(
          "Parent node must belong to the same project.",
        );
      }
      node.parent = parentNode;
    }
    node.project = await this.projectsService.getProjectById(nodeDto.projectId);

    return await this.repository.save(node);
  }

  // Only updates name for now, but can be extended to update other fields
  async updateNode(id: string, nodeDto: Partial<CreateNodeDto>) {
    const node = await this.getNodeById(id);

    if (nodeDto.name) {
      node.name = nodeDto.name;
    }
    return await this.repository.save(node);
  }

  async deleteNode(id: string) {
    const node = await this.getNodeById(id);
    // Note: For now, we are only allowing the deletion of empty folders
    if (node.isFolder) {
      const child = await this.repository.findOneBy({ parent: { id } });
      if (child) {
        throw new ConflictException(
          "Cannot delete a folder that contains nodes",
        );
      }
    }

    await this.repository.remove(node);
  }
}
