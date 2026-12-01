"use client";
import NodeCard from "$src/app/file-upload/components/node-card";
import { NodeDto } from "@repo/types";
import { messages } from "$src/i18n/messages";
import WrappedModal from "$src/app/components/wrapped-modal";
import CreateFileForm from "./create-file-form";
import WrappedButton from "$src/app/components/wrapped-button";
import CreateFolderForm from "./create-folder-form";
import { Stack } from "@mui/material";
import BackButton from "$src/app/components/back-button";
import { useParams } from "next/navigation";
import WrappedBreadcrumbs from "$src/app/components/wrapped-breadcrumbs";

type NodeSectionProps = {
  isFolderNodeSection?: boolean; // Currently, we have 2 different sections - Files and Folder
  nodes: NodeDto[];
};

const HARDCODED_CRUMBS = [
  {
    href: "/file-upload",
    name: "Home",
    isActive: false,
  },
  {
    href: "/folders/a81d4f70-2e9b-4c15-8f63-0b7e9d2c4a18",
    name: "Drive",
    isActive: false,
  },
  {
    href: "/folders/5c0e7b3a-91f2-4d6e-a7c8-e3b1f4d09a52",
    name: "Work",
    isActive: false,
  },
  {
    href: "/folders/d9462a1f-8c7e-4b03-9e5a-1f2c6b8d7e40",
    name: "Clients",
    isActive: false,
  },
  {
    href: "/folders/27b8e5c4-0a1d-4f9b-b6e2-9c3d7a5f1e86",
    name: "Acme Corp",
    isActive: false,
  },
  {
    href: "/folders/e1f4c9a2-6d38-4a7b-8c0e-2b9f5d1a3c77",
    name: "2026",
    isActive: false,
  },
  {
    href: "/folders/0b6d3e8f-4c2a-4e91-a5d7-7f1e8c2b9d04",
    name: "Projects",
    isActive: false,
  },
  {
    href: "/folders/94a7c1d5-f3e0-4b8c-9a16-6e2d0b5f8c31",
    name: "Website Redesign",
    isActive: false,
  },
  {
    href: "/folders/6e2f8a0c-5d9b-4371-8e4a-c1b7f3d26a9e",
    name: "Phase 2",
    isActive: false,
  },
  {
    href: "/folders/c3d0b9e7-1a6f-4f52-b8c3-4a5e9d7f0b12",
    name: "Design",
    isActive: false,
  },
  {
    href: "/folders/4a8e6f2d-9b13-4c7a-a0e5-8d3f1c6b7e29",
    name: "Mockups",
    isActive: false,
  },
  {
    href: "/folders/f7c2d1b4-3e8a-4d60-9f1b-5a0e2c8d4f63",
    name: "Homepage",
    isActive: false,
  },
  {
    href: "/folders/1d9b5e3f-a74c-4b28-8e6d-0c4f2a9b7d15",
    name: "Variants",
    isActive: false,
  },
  {
    href: "/folders/b5a0e8c6-2f7d-4917-b3c4-9e8d1f6a0b27",
    name: "Round 3",
    isActive: false,
  },
  {
    href: "/folders/72e4f9d1-c8b5-4a3e-94f7-3b2a6e0d8c58",
    name: "Feedback",
    isActive: false,
  },
  {
    href: "/folders/9f1c6a3e-0d5b-4e8f-a2c9-7e4b8d1f5a06",
    name: "Legal Review",
    isActive: false,
  },
  {
    href: "/folders/2c7b4e90-6a1f-4d3c-8b5e-f0a9c3d2e714",
    name: "Exports",
    isActive: false,
  },
  {
    href: "/folders/e08d2b7f-5c9a-4f14-9d6b-2a8e4f0c1b93",
    name: "Archived",
    isActive: false,
  },
  {
    href: "/folders/58f3a6c2-d1e9-4b07-a4f8-6c0d9e2b7a41",
    name: "Old Drafts",
    isActive: false,
  },
  {
    href: "/folders/c6e9d4b1-7f20-4a85-b9e3-1d5f8a0c6e62",
    name: "Final v2 (copy)",
    isActive: true,
  },
];
export default function NodeSection({
  isFolderNodeSection = false,
  nodes,
}: NodeSectionProps) {
  const section_label = isFolderNodeSection
    ? messages.FileUpload.sections.folders
    : messages.FileUpload.sections.files;
  const { id } = useParams<{ id: string[] }>();
  const folderId = id !== undefined ? id[0] : null;
  const isAtRootFolder = folderId ? false : true;

  const createFileModalTitle = messages.FileUpload.createFileModal.title;
  const createFolderModalTitle = messages.FileUpload.createFolderModal.title;

  return (
    <>
      <Stack className="flex flex-row items-center justify-between">
        <Stack className="flex flex-row items-center gap-5">
          {isFolderNodeSection && !isAtRootFolder ? <BackButton /> : null}
          <span className="whitespace-nowrap text-2xl font-semibold text-white">
            {section_label}
          </span>
        </Stack>
        {isFolderNodeSection ? (
          <>
            <WrappedBreadcrumbs crumbs={HARDCODED_CRUMBS} />
            <Stack className="flex flex-row items-center gap-2">
              <WrappedModal
                title={createFileModalTitle}
                content={<CreateFileForm />}
                trigger={(open) => (
                  <WrappedButton
                    onClick={open}
                    content={createFileModalTitle}
                  />
                )}
              />
              <WrappedModal
                title={createFolderModalTitle}
                content={<CreateFolderForm />}
                trigger={(open) => (
                  <WrappedButton
                    onClick={open}
                    content={createFolderModalTitle}
                  />
                )}
              />
            </Stack>
          </>
        ) : null}
      </Stack>
      <Stack direction="row" className="flex flex-wrap gap-4 py-4">
        {nodes.map((node) => (
          <NodeCard key={node.id} node={node} />
        ))}
      </Stack>
    </>
  );
}
