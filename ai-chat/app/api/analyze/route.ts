import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { z } from "zod";

export const maxDuration = 90;

// Use ONLY names that exist for your key (check /api/models, see below).
const MODELS = ["gemini-3.8-flash"];

const ResultSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string(),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  suggestions: z.array(z.string()),
});

const SYSTEM = `You are an expert technical recruiter.
Compare the RESUME to the JOB DESCRIPTION.
Respond with ONLY valid JSON, no markdown, no extra text, in exactly this shape:
{"score": number 0-100, "summary": string (2 sentences), "matchedSkills": string[], "missingSkills": string[], "suggestions": string[] (3-5 concrete resume improvements)}`;

export async function POST(req: Request) {
  const { resume, jobDescription } = await req.json();

  if (!resume?.trim() || !jobDescription?.trim()) {
    return Response.json(
      { error: "Please provide both a resume and a job description." },
      { status: 400 }
    );
  }

  const errors: string[] = [];

  for (const name of MODELS) {
    // Try each model up to 3 times, waiting between attempts (handles 503 spikes)
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const start = Date.now();
        const { text } = await generateText({
          model: google(name),
          system: SYSTEM,
          prompt: `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}`,
          maxRetries: 0,
          abortSignal: AbortSignal.timeout(40_000),
        });

        const cleaned = text.replace(/```json|```/g, "").trim();
        const parsed = ResultSchema.safeParse(JSON.parse(cleaned));

        if (!parsed.success) {
          errors.push(`${name}: wrong JSON shape`);
          console.error(name, "validation failed:", parsed.error.issues);
          continue; // retry
        }

        console.log(`${name} replied in ${Date.now() - start}ms (attempt ${attempt})`);
        return Response.json({ ...parsed.data, model: name });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`${name} (attempt ${attempt}): ${msg}`);
        console.error(`${name} attempt ${attempt} failed:`, msg);

        // Wait before retrying only for temporary errors
        const temporary = /high demand|overloaded|unavailable|503|timeout/i.test(msg);
        if (!temporary) break; // permanent error (404, bad key), so don't retry
        await new Promise((r) => setTimeout(r, attempt * 3000));
      }
    }
  }

  return Response.json(
    { error: `Could not analyze right now. ${errors[errors.length - 1] ?? ""}` },
    { status: 503 }
  );
}