
  //  `https://generativelanguage.googleapis.com/v1beta/models?key=${key}&pageSize=100`
  

import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { IMAGE_MODELS, tryModels } from "../../lib/ai";

export const maxDuration = 90;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return Response.json({ error: "Please describe the image." }, { status: 400 });
    }

    const result = await tryModels(IMAGE_MODELS, (name) =>
      generateText({
        model: google(name),
        prompt,
        providerOptions: { google: { responseModalities: ["TEXT", "IMAGE"] } },
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(60_000),
      })
    );

    const images = result.files
      .filter((f) => f.mediaType.startsWith("image/"))
      .map((f) => `data:${f.mediaType};base64,${f.base64}`);

    if (images.length === 0) {
      return Response.json(
        { error: "The model returned no image. Try a more specific prompt." },
        { status: 502 }
      );
    }

    return Response.json({ text: result.text, images });
  } catch (err) {
    console.error("image error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}