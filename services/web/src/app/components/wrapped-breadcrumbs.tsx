import * as React from "react";
import { useState, Fragment } from "react";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Crumb = {
  href: string;
  name: string;
  isActive: boolean;
};

type WrappedBreadcrumbsProps = {
  crumbs: Crumb[];
};

export default function WrappedBreadcrumbs({ crumbs }: WrappedBreadcrumbsProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const open = Boolean(anchorEl);
  const router = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement> | null) => {
    if (event) {
      setAnchorEl(event.currentTarget);
    }
  };

  // Navigates to the href and closes the modal
  const handleClose = (href: string) => {
    router.push(href);
    setAnchorEl(null);
  };

  // Use Menu Strategy (at first)
  const firstCrumb = crumbs[0];
  const middleCrumbs = crumbs.slice(1, -2);
  const lastCrumbs = crumbs.slice(-2).filter((crumb) => crumb !== firstCrumb);

  return (
    <Fragment>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        aria-labelledby="with-menu-demo-breadcrumbs"
      >
        {middleCrumbs.map((crumb: Crumb) => {
          return (
            <MenuItem key={crumb.href} onClick={() => handleClose(crumb.href)}>
              {crumb.name}
            </MenuItem>
          );
        })}
      </Menu>
      <Breadcrumbs
        maxItems={8}
        aria-label="breadcrumbs"
        sx={{ maxWidth: 500, color: "common.white" }}
      >
        {/* Render the first crumb */}
        <Link
          key={firstCrumb.href}
          className="text-inherit no-underline hover:underline"
          color="inherit"
          href={firstCrumb.href}
        >
          {firstCrumb.name}
        </Link>

        {/* Render the menu condensation, if there are many crumbs*/}
        {middleCrumbs.length > 0 ? (
          <IconButton color="inherit" size="small" onClick={handleClick}>
            <MoreHorizIcon />
          </IconButton>
        ) : null}

        {/* Render the last two crumbs */}
        {lastCrumbs.length > 0
          ? lastCrumbs.map((crumb) => {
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
            })
          : null}
      </Breadcrumbs>
    </Fragment>
  );
}
