export const TEXT_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
];

export const IMAGE_MODELS = [
  "gemini-3.1-flash-image",
  "gemini-3.1-flash-lite-image",
  "gemini-3-pro-image",
];

export function isTemporaryModelError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /high demand|overloaded|temporarily unavailable|service unavailable|resource[\s_-]*exhausted|\b429\b|\b503\b|rate.?limit/i.test(
    message
  );
}

export function isModelTimeout(err: unknown): boolean {
  if (err instanceof Error && err.name === "TimeoutError") {
    return true;
  }
  const message = err instanceof Error ? err.message : String(err);
  return /timed?\s*out|timeout|deadline/i.test(message);
}

// Falls through to another model when the provider is busy, slow, or unavailable.
export async function tryModels<T>(
  names: readonly string[],
  run: (name: string) => Promise<T>
): Promise<T> {
  if (names.length === 0) {
    throw new Error("No models configured.");
  }

  let lastErr: unknown;
  for (const name of names) {
    try {
      const start = Date.now();
      const result = await run(name);
      console.log(`${name} replied in ${Date.now() - start}ms`);
      return result;
    } catch (err) {
      lastErr = err;
      const message = err instanceof Error ? err.message : String(err);
      console.error(`${name} failed:`, message);
    }
  }

  throw lastErr ?? new Error("All configured models failed.");
}
