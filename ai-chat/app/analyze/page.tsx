"use client";
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

type Result = {
  score: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  tailoredBullets: string[];
  model: string;
};

const MAX_INPUT_LENGTH = 12_000;
const SAMPLE_RESUME = `Frontend developer with 3 years of experience building responsive React and TypeScript applications.
- Built reusable UI components used across 4 product areas.
- Improved page load performance by 28% by reducing bundle size and optimizing images.
- Collaborated with design and backend teams in two-week Agile sprints.
Skills: React, TypeScript, JavaScript, CSS, accessibility, REST APIs, Git.`;
const SAMPLE_JOB = `Senior Frontend Engineer
We are looking for an engineer to build accessible, high-performance web experiences.
Requirements:
- 3+ years building production applications with React and TypeScript.
- Strong knowledge of CSS, responsive design, accessibility, and browser performance.
- Experience integrating REST APIs and collaborating with design and backend teams.
- Familiarity with testing, CI/CD, and mentoring is a plus.`;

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

  function loadSample() {
    setResume(SAMPLE_RESUME);
    setJobDescription(SAMPLE_JOB);
    setResult(null);
    setError("");
  }

  function reset() {
    setResume("");
    setJobDescription("");
    setResult(null);
    setError("");
  }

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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function copyReport() {
    if (!result) return;
    const report = [
      `Match score: ${result.score}%`,
      result.summary,
      `Matched skills: ${result.matchedSkills.join(", ")}`,
      `Skills to strengthen: ${result.missingSkills.join(", ")}`,
      "Resume suggestions:",
      ...result.suggestions.map((item) => `- ${item}`),
      "Tailored resume bullets:",
      ...result.tailoredBullets.map((item) => `- ${item}`),
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(report);
    } catch {
      setError("Could not copy the report. Check your browser clipboard permissions.");
    }
  }

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(145deg, #f3f6ff 0%, #f8f9fc 45%, #f3f5f8 100%)",
        py: { xs: 3, md: 5 },
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={3}>
          <Box>
            <Chip
              icon={<AutoAwesomeIcon />}
              label="AI-powered career insights"
              color="primary"
              variant="outlined"
              sx={{ mb: 1.5 }}
            />
            <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: "-0.03em", mb: 1 }}>
              Find your next great match
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
              Compare a resume with a role, spot skill gaps, and get practical, AI-generated ways to
              tailor your experience.
            </Typography>
          </Box>

          <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{
                mb: 2,
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Your information
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Paste relevant details. The AI uses them to produce a focused comparison.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={loadSample}
                  disabled={loading}
                >
                  Try sample
                </Button>
                <Button
                  variant="text"
                  color="inherit"
                  startIcon={<RestartAltIcon />}
                  onClick={reset}
                  disabled={loading || (!resume && !jobDescription && !result)}
                >
                  Reset
                </Button>
              </Stack>
            </Stack>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Resume"
                placeholder="Paste your experience, skills, and achievements…"
                multiline
                minRows={10}
                maxRows={16}
                value={resume}
                onChange={(e) => setResume(e.target.value.slice(0, MAX_INPUT_LENGTH))}
                helperText={`${resume.length.toLocaleString()} / ${MAX_INPUT_LENGTH.toLocaleString()} characters`}
                slotProps={{ htmlInput: { maxLength: MAX_INPUT_LENGTH } }}
                disabled={loading}
                sx={{ bgcolor: "#fff" }}
              />
              <TextField
                label="Job description"
                placeholder="Paste the role requirements and responsibilities…"
                multiline
                minRows={10}
                maxRows={16}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value.slice(0, MAX_INPUT_LENGTH))}
                helperText={`${jobDescription.length.toLocaleString()} / ${MAX_INPUT_LENGTH.toLocaleString()} characters`}
                slotProps={{ htmlInput: { maxLength: MAX_INPUT_LENGTH } }}
                disabled={loading}
                sx={{ bgcolor: "#fff" }}
              />
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{
                mt: 2,
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Your resume and job description are sent to Google Gemini for analysis.
              </Typography>
              <Button
                variant="contained"
                size="large"
                endIcon={<AutoAwesomeIcon />}
                onClick={analyze}
                disabled={loading || !resume.trim() || !jobDescription.trim()}
              >
                {loading ? "Analyzing…" : "Analyze match"}
              </Button>
            </Stack>
            {loading && <LinearProgress sx={{ mt: 2, borderRadius: 1 }} />}
          </Paper>

          {error && (
            <Alert severity="error" onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {loading && (
            <Paper sx={{ p: 2, borderRadius: 3 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <CircularProgress size={22} />
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>Comparing your experience</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Matching skills and preparing tailored resume guidance…
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )}

          {result && (
            <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { xs: "stretch", sm: "center" },
                }}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 750 }}>
                    Your match report
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    AI-generated guidance. Verify every suggestion before using it.
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  {result.model && <Chip size="small" label={`Model: ${result.model}`} variant="outlined" />}
                  <Button
                    variant="outlined"
                    startIcon={<ContentCopyOutlinedIcon />}
                    onClick={() => void copyReport()}
                  >
                    Copy report
                  </Button>
                </Stack>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "auto 1fr" },
                  gap: 3,
                  alignItems: "center",
                }}
              >
                <Box sx={{ position: "relative", display: "inline-flex", justifySelf: "center" }}>
                  <CircularProgress
                    variant="determinate"
                    value={result.score}
                    size={132}
                    thickness={5}
                    color={scoreColor(result.score)}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                      {Math.round(result.score)}%
                    </Typography>
                    <Typography variant="caption" color="text.secondary">match</Typography>
                  </Box>
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Match overview
                  </Typography>
                  <Typography color="text.secondary">{result.summary}</Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2,
                  mt: 3,
                }}
              >
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                    Skills that match
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {result.matchedSkills.length > 0 ? (
                      result.matchedSkills.map((skill) => (
                        <Chip key={skill} label={skill} color="success" variant="outlined" />
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">No direct matches found.</Typography>
                    )}
                  </Box>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                    Skills to strengthen
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {result.missingSkills.length > 0 ? (
                      result.missingSkills.map((skill) => (
                        <Chip key={skill} label={skill} color="warning" variant="outlined" />
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">No major gaps identified.</Typography>
                    )}
                  </Box>
                </Paper>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2,
                  mt: 2,
                }}
              >
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                    Tailored resume bullets
                  </Typography>
                  <Stack component="ul" spacing={1} sx={{ m: 0, pl: 2.5 }}>
                    {result.tailoredBullets?.length ? result.tailoredBullets.map((item, i) => (
                      <Typography component="li" key={`${i}-${item}`} color="text.secondary">
                        {item}
                      </Typography>
                    )) : (
                      <Typography component="li" color="text.secondary">
                        No tailored bullets were returned. Review the suggestions and run the analysis again.
                      </Typography>
                    )}
                  </Stack>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                    Recommended next steps
                  </Typography>
                  <Stack component="ol" spacing={1} sx={{ m: 0, pl: 2.5 }}>
                    {result.suggestions.map((item, i) => (
                      <Typography component="li" key={`${i}-${item}`} color="text.secondary">
                        {item}
                      </Typography>
                    ))}
                  </Stack>
                </Paper>
              </Box>
            </Paper>
          )}
        </Stack>
      </Container>
    </Box>
  );
}