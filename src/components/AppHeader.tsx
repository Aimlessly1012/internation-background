"use client";
import { AppBar, Toolbar, Typography, Button, IconButton } from "@mui/material";
import { Menu as MenuIcon } from "@mui/icons-material";
import Link from "next/link";

export interface NavItem {
  text: string;
  href: string;
}

export interface AppHeaderProps {
  title: string;
  navItems?: NavItem[];
  onMenuClick?: () => void;
}

export function AppHeader({
  title,
  navItems = [],
  onMenuClick,
}: AppHeaderProps) {
  return (
    <AppBar
      position="static"
      sx={{ mb: 4, position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000 }}
    >
      <Toolbar>
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="menu"
          sx={{ mr: 2 }}
          onClick={onMenuClick}
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>

        {navItems.map((item, index) => (
          <Button
            key={index}
            color="inherit"
            component={Link}
            href={item.href}
            sx={{ mr: 2 }}
          >
            {item.text}
          </Button>
        ))}
      </Toolbar>
    </AppBar>
  );
}
