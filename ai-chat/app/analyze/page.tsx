"use client";
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

type Result = {
  score: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
};

function scoreColor(score: number): "success" | "warning" | "error" {
  if (score >= 75) return "success";
  if (score >= 50) return "warning";
  return "error";
}

export default function MatchPage() {
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription }),
      });
      const raw = await res.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error("Server sent an invalid response. Check the terminal.");
      }
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f5f7", py: 4 }}>
      <Container maxWidth="lg">
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          AI Resume-Job Matcher
        </Typography>

        {/* Inputs */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
            mb: 2,
          }}
        >
          <TextField
            label="Paste your resume"
            multiline
            minRows={10}
            maxRows={14}
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            sx={{ bgcolor: "#fff" }}
          />
          <TextField
            label="Paste the job description"
            multiline
            minRows={10}
            maxRows={14}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            sx={{ bgcolor: "#fff" }}
          />
        </Box>

        <Button
          variant="contained"
          size="large"
          onClick={analyze}
          disabled={loading || !resume.trim() || !jobDescription.trim()}
        >
          {loading ? "Analyzing…" : "Analyze match"}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {loading && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}>
            <CircularProgress size={24} />
            <Typography sx={{ color: "text.secondary" }}>
              Analyzing, this can take up to 30 seconds…
            </Typography>
          </Box>
        )}

        {/* Results */}
        {result && (
          <Paper sx={{ p: 3, mt: 3, borderRadius: 3 }} elevation={3}>
            <Box sx={{ display: "flex", gap: 3, alignItems: "center", flexWrap: "wrap" }}>
              <Box sx={{ position: "relative", display: "inline-flex" }}>
                <CircularProgress
                  variant="determinate"
                  value={result.score}
                  size={110}
                  thickness={5}
                  color={scoreColor(result.score)}
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {Math.round(result.score)}%
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ flex: 1, minWidth: 240 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Match score
                </Typography>
                <Typography sx={{ color: "text.secondary" }}>{result.summary}</Typography>
              </Box>
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
              Matched skills
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {result.matchedSkills.map((s, i) => (
                <Chip key={i} label={s} color="success" variant="outlined" />
              ))}
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
              Missing skills
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {result.missingSkills.map((s, i) => (
                <Chip key={i} label={s} color="error" variant="outlined" />
              ))}
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
              Suggestions
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {result.suggestions.map((s, i) => (
                <li key={i}>
                  <Typography sx={{ mb: 0.5 }}>{s}</Typography>
                </li>
              ))}
            </Box>
          </Paper>
        )}
      </Container>
    </Box>
  );
}