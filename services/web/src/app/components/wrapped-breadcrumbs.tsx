import * as React from "react";
import { useState, Fragment } from "react";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useRouter } from "next/navigation";
import MuiLink from "@mui/material/Link";
import { Typography } from "@mui/material";
import Link from "next/link";
import { messages } from "$src/i18n/messages";

export type Crumb = {
  href: string;
  name: string;
};

type WrappedBreadcrumbsProps = {
  crumbs: Crumb[];
};

export default function WrappedBreadcrumbs({
  crumbs,
}: WrappedBreadcrumbsProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const open = Boolean(anchorEl);
  const router = useRouter();

  const handleOpenDropdown = (
    event: React.MouseEvent<HTMLButtonElement> | null,
  ) => {
    if (event) {
      setAnchorEl(event.currentTarget);
    }
  };

  // Navigates to the href (if need be) and closes the modal
  const handleClose = (href?: string) => {
    if (href) router.push(href);
    setAnchorEl(null);
  };

  const [firstCrumb, ...remainingCrumbs] = crumbs;
  const middleCrumbs =
    remainingCrumbs.length > 2
      ? remainingCrumbs.slice(0, -2)
      : [];
  const lastCrumbs =
    remainingCrumbs.length > 2
      ? remainingCrumbs.slice(-2)
      : remainingCrumbs;

  if (!firstCrumb) return null;

  return (
    <Fragment>
      <Menu anchorEl={anchorEl} open={open} onClose={() => handleClose()}>
        {middleCrumbs.map((crumb: Crumb) => {
          return (
            <MenuItem
              key={crumb.href}
              onClick={() => handleClose(crumb.href)}
              sx={{ maxWidth: 500 }}
              title={crumb.name} // Shows the full name on hover
            >
              <Typography noWrap>{crumb.name}</Typography>
            </MenuItem>
          );
        })}
      </Menu>
      <Breadcrumbs
        maxItems={8}
        aria-label={messages.Components.breadcrumbs}
        sx={{
          color: "common.white",
        }}
      >
        {/* Render the first crumb */}
        <MuiLink
          component={Link}
          key={firstCrumb.href}
          className="font-roboto-mono text-lg font-bold text-white no-underline hover:underline"
          color="inherit"
          href={firstCrumb.href}
          title={firstCrumb.name}
          sx={{ display: "block", maxWidth: 160 }}
          noWrap
        >
          {firstCrumb.name}
        </MuiLink>

        {/* Render the menu condensation, if there are many crumbs*/}
        {middleCrumbs.length > 0 ? (
          <IconButton color="inherit" size="small" onClick={handleOpenDropdown}>
            <MoreHorizIcon />
          </IconButton>
        ) : null}

        {/* Render the last two crumbs */}
        {lastCrumbs.length > 0
          ? lastCrumbs.map((crumb) => {
              return (
                <MuiLink
                  component={Link}
                  key={crumb.href}
                  className="font-roboto-mono text-lg font-bold text-white no-underline hover:underline"
                  color="inherit"
                  href={crumb.href}
                  title={crumb.name}
                  sx={{ display: "block", maxWidth: 160 }}
                  noWrap
                >
                  {crumb.name}
                </MuiLink>
              );
            })
          : null}
      </Breadcrumbs>
    </Fragment>
  );
}
