"use client";
import Link from "next/link";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  Typography,
} from "@mui/material";
import { projects } from "./lib/projects";

export default function Home() {
  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#f4f5f7", py: 6 }}>
      <Container maxWidth="lg">
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>
          Gen AI Projects
        </Typography>
        <Typography sx={{ color: "text.secondary", mb: 5, maxWidth: 650 }}>
          Hands-on projects built with Next.js, TypeScript, the Vercel AI SDK and Gemini.
          Pick a project to try it.
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
            gap: 3,
          }}
        >
          {projects.map((p) => {
            const disabled = p.status === "soon";
            const content = (
              <CardContent sx={{ height: "100%" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {p.title}
                  </Typography>
                  <Chip
                    size="small"
                    label={disabled ? "Coming soon" : "Live"}
                    color={disabled ? "default" : "success"}
                  />
                </Box>
                <Typography sx={{ color: "text.secondary", mb: 2 }}>{p.description}</Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {p.tags.map((t) => (
                    <Chip key={t} label={t} size="small" variant="outlined" />
                  ))}
                </Box>
              </CardContent>
            );

            return (
              <Card
                key={p.href}
                sx={{
                  borderRadius: 3,
                  opacity: disabled ? 0.6 : 1,
                  transition: "transform .15s, box-shadow .15s",
                  "&:hover": disabled
                    ? {}
                    : { transform: "translateY(-4px)", boxShadow: 6 },
                }}
              >
                {disabled ? (
                  content
                ) : (
                  <CardActionArea component={Link} href={p.href} sx={{ height: "100%" }}>
                    {content}
                  </CardActionArea>
                )}
              </Card>
            );
          })}
        </Box>
      </Container>
    </Box>
  );
}