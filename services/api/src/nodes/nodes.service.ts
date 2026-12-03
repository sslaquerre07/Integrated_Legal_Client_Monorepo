// app/api/nodes/nodes.service.ts
import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ItemNode } from "../entities/node.entity";
import { CreateNodeDto, NodeDto } from "@repo/types";

@Injectable()
export class NodesService {
  constructor(
    @InjectRepository(ItemNode)
    private readonly repository: Repository<ItemNode>,
  ) {}

  // Private helper functions
  private normalizeTree(nodes: any[]) {
    const tree: any[] = [];
    const structuralMap = new Map<string, any>();
    const entities: Record<string, any> = {};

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
      const structuralNode = structuralMap.get(node.id);
      if (node.parent_id && structuralMap.has(node.parent_id)) {
        structuralMap.get(node.parent_id).children.push(structuralNode);
      } else {
        tree.push(structuralNode);
      }
    });

    return { tree, entities };
  }

  async getNodeById(id: string) {
    return await this.repository.findOneByOrFail({ id });
  }

  async getFolderStructure(depth: number = 3, rootId?: string) {
    // Two recursive walks in one query; one down to find nodes, the other up to build the path

    const query = `
      WITH RECURSIVE 
      node_tree AS (
        SELECT id, name, is_folder, parent_id, 1 AS level
        FROM nodes
        WHERE ($2::uuid IS NULL AND parent_id IS NULL)
           OR id = $2::uuid

        UNION ALL

        SELECT n.id, n.name, n.is_folder, n.parent_id, nt.level + 1
        FROM nodes n
        INNER JOIN node_tree nt ON n.parent_id = nt.id
        WHERE nt.level < $1
      ),
      node_path AS (
        SELECT id, name, parent_id, 1 AS level
        FROM nodes
        WHERE id = $2::uuid

        UNION ALL

        SELECT n.id, n.name, n.parent_id, np.level + 1
        FROM nodes n
        INNER JOIN node_path np ON n.id = np.parent_id
      )

      SELECT
        (
          SELECT
            COALESCE(json_agg(
              json_build_object('id', id, 'name', name)
              ORDER BY level DESC
            ), '[]'::json) FROM node_path
        ) AS path,
        (
          SELECT
            COALESCE(json_agg(
              json_build_object('id', id, 'name', name, 'is_folder', is_folder, 'parent_id', parent_id)
              ORDER BY level, name
            ), '[]'::json) FROM node_tree
        ) AS nodes;
    `;

    const [{ nodes, path }] = await this.repository.query(query, [
      depth,
      rootId ?? null,
    ]);

    const folderStructure = { path, ...this.normalizeTree(nodes) };
    return folderStructure;
  }

  async createNode(nodeDto: CreateNodeDto) {
    const node = this.repository.create(nodeDto);
    if (nodeDto.parentId) {
      const parentNode = await this.getNodeById(nodeDto.parentId);
      if (!parentNode.isFolder)
        throw new ConflictException("Cannot add a node to a file");
      node.parent = parentNode;
    }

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
