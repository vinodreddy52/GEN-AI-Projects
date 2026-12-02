import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { TEXT_MODELS, tryModels } from "../../lib/ai";

export const maxDuration = 90;

type In = { role: "user" | "assistant"; content: string; image?: string };

export async function POST(req: Request) {
  try {
    const { messages }: { messages: In[] } = await req.json();

    const modelMessages = messages.map((m) =>
      m.role === "user" && m.image
        ? {
            role: "user" as const,
            content: [
              { type: "text" as const, text: m.content },
              { type: "image" as const, image: m.image },
            ],
          }
        : { role: m.role, content: m.content }
    );

    const { text } = await tryModels(TEXT_MODELS, (name) =>
      generateText({
        model: google(name),
        system:
          "You are a helpful assistant for frontend developers. Keep answers clear and concise.",
        messages: modelMessages,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(25_000),
      })
    );

    return Response.json({ text });
  } catch (err) {
    console.error("chat error:", err);
    const message =
      err instanceof Error && err.name === "TimeoutError"
        ? "The model took too long to respond. Google may be busy, so try again in a minute."
        : err instanceof Error
        ? err.message
        : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}