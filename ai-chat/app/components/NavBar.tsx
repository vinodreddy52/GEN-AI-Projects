"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppBar, Box, Button, CssBaseline, Toolbar, Typography } from "@mui/material";
import { projects } from "../lib/projects";

export default function NavBar() {
  const pathname = usePathname();
  const live = projects.filter((p) => p.status === "live");

  return (
    <>
      <CssBaseline />
      <AppBar position="sticky" elevation={1} sx={{ bgcolor: "#111827" }}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography
            component={Link}
            href="/"
            variant="h6"
            sx={{ fontWeight: 700, color: "#fff", textDecoration: "none", mr: 2 }}
          >
            Gen AI Lab
          </Typography>

          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
            {live.map((p) => (
              <Button
                key={p.href}
                component={Link}
                href={p.href}
                sx={{
                  color: "#fff",
                  opacity: pathname === p.href ? 1 : 0.7,
                  borderBottom:
                    pathname === p.href ? "2px solid #60a5fa" : "2px solid transparent",
                  borderRadius: 0,
                  textTransform: "none",
                }}
              >
                {p.title}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>
    </>
  );
}