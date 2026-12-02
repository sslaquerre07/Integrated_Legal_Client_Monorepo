import * as React from "react";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "next/link";

// function handleClick(event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
//   // event.preventDefault();
//   console.info("You clicked a breadcrumb.");
// }

type Crumb = {
  href: string;
  name: string;
  isActive: boolean;
};

type WrappedBreadcrumbsProps = {
  crumbs: Crumb[];
};

export default function WrappedBreadcrumbs({
  crumbs,
}: WrappedBreadcrumbsProps) {
  return (
    <Breadcrumbs
      maxItems={8}
      aria-label="breadcrumb"
      sx={{ maxWidth: 450, color: "common.white" }}
    >
      {crumbs.map((crumb: Crumb) => {
        if (!crumb.isActive) {
          return (
            <Link
              key={crumb.href}
              className="text-inherit no-underline hover:underline"
              color="inherit"
              href={crumb.href}
            >
              {crumb.name}
            </Link>
          );
        } else {
          return (
            <Typography key={crumb.href} sx={{ color: "inherit" }}>
              {crumb.name}
            </Typography>
          );
        }
      })}
    </Breadcrumbs>
  );
}

// <div role="presentation" onClick={handleClick}>
//   <Breadcrumbs aria-label="breadcrumb">
//     <Link underline="hover" color="inherit" href="/">
//       MUI
//     </Link>
//     <Link
//       underline="hover"
//       color="inherit"
//       href="/material-ui/getting-started/installation/"
//     >
//       Core
//     </Link>
//     <Typography sx={{ color: "text.primary" }}>Breadcrumbs</Typography>
//   </Breadcrumbs>
// </div>
