import { NodeDto } from "@repo/types";
import { ItemNode } from "../common/entities/node.entity";

export function toNodeDto(entity: ItemNode): NodeDto {
  return <NodeDto>{
    id: entity.id,
    name: entity.name,
    isFolder: entity.isFolder,
    parentId: entity.parent?.id,
  };
}
