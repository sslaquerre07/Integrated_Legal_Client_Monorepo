import { createSelector } from "@reduxjs/toolkit";

import { nodesApiSlice } from "./nodesApiSlice";
import {
  folderStructureArgs,
  parseFoldersAndFilesFromParentId,
} from "$src/store/nodesApi/utils";
import { RootState } from "../store";
import { AncestorNodeDto } from "@repo/types";
import { messages } from "$src/i18n/messages";

// Below is a useful selector strategy courtesy of
// https://redux.js.org/tutorials/essentials/part-8-rtk-query-advanced#selecting-users-data
// This ensures we work with one cache

function selectFolderStructure(currentProjectId: string, currentFolderId: string | null) {
  return createSelector([(state: RootState) => state], (state) => {
    const args = folderStructureArgs(currentProjectId, currentFolderId);
    return nodesApiSlice.endpoints.getFolderStructure.select(args)(state);
  });
}

function selectEntities(currentProjectId: string, currentFolderId: string | null) {
  return createSelector(
    [selectFolderStructure(currentProjectId, currentFolderId)],
    (folderStructure) => {
      if (folderStructure.data == null) {
        return {};
      } else {
        return folderStructure.data.entities;
      }
    },
  );
}

// Only export a subset of the selectors - ones needed outside this file

export function selectFilesAndFolders(currentProjectId: string, currentFolderId: string | null) {
  return createSelector([selectEntities(currentProjectId, currentFolderId)], (entities) =>
    parseFoldersAndFilesFromParentId(entities, currentFolderId ?? undefined),
  );
}

export function selectPath(
  currentProjectId: string,
  currentFolderId: string | null,
) {
  return createSelector(
    [selectFolderStructure(currentProjectId, currentFolderId)],
    (folderStructure) => {
      if (folderStructure.data == null) {
        return [];
      } else {
        const path: AncestorNodeDto[] = [
          { name: messages.FoldersPage.breadcrumbs.home, id: null },
          ...folderStructure.data.path,
        ];
        return path;
      }
    },
  );
}
