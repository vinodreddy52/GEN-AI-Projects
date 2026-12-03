import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { z } from "zod";
import {
  isModelTimeout,
  isTemporaryModelError,
  TEXT_MODELS,
  tryModels,
} from "../../lib/ai";

export const maxDuration = 90;

const ResultSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string(),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  suggestions: z.array(z.string()),
  tailoredBullets: z.array(z.string()).default([]),
});

const SYSTEM = `You are an expert technical recruiter.
Compare the RESUME to the JOB DESCRIPTION.
Respond with ONLY valid JSON, no markdown, no extra text, in exactly this shape:
{"score": number 0-100, "summary": string (2 sentences), "matchedSkills": string[], "missingSkills": string[], "suggestions": string[] (3-5 concrete resume improvements), "tailoredBullets": string[] (2-3 truthful resume bullets based only on the supplied resume; do not invent facts)}`;

export async function POST(req: Request) {
  try {
    const { resume, jobDescription } = await req.json();

    if (!resume?.trim() || !jobDescription?.trim()) {
      return Response.json(
        { error: "Please provide both a resume and a job description." },
        { status: 400 }
      );
    }

    const result = await tryModels(TEXT_MODELS, async (name) => {
      const { text } = await generateText({
        model: google(name),
        system: SYSTEM,
        prompt: `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}`,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(25_000),
      });

      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = ResultSchema.safeParse(JSON.parse(cleaned));
      if (!parsed.success) {
        throw new Error(`${name} returned an invalid analysis response.`);
      }
      return { ...parsed.data, model: name };
    });

    return Response.json(result);
  } catch (err) {
    console.error("analysis error:", err);
    if (isTemporaryModelError(err)) {
      return Response.json(
        { error: "Google's AI service is busy right now. Please try again shortly." },
        { status: 503 }
      );
    }

    if (isModelTimeout(err)) {
      return Response.json(
        { error: "All text models took too long to respond. Please try again shortly." },
        { status: 504 }
      );
    }

    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 502 });
  }
}