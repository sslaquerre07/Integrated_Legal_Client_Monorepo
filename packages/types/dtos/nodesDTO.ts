export interface TreeNodeDto {
  id: string;
  children: TreeNodeDto[] | null;
}

export interface CreateNodeDto {
  name: string;
  isFolder: boolean;
  projectId: string;
  parentId?: string;
}

export interface NodeDto {
  id: string;
  name: string;
  isFolder: boolean;
  updatedAt: string;
  parentId?: string;
}

export interface AncestorNodeDto {
  id: string | null;
  name: string;
}

export interface FolderStructureDto {
  tree: TreeNodeDto[];
  entities: Record<string, NodeDto>;
  path: AncestorNodeDto[];
}

export interface VersionDto {
  id: string;
  createdAt: string;
  isCurrent: boolean;
}
