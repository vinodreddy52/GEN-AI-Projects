export const TEXT_MODELS = [
  "gemini-3.8-flash",
  // Add 1-2 more names from the textModels list at /api/models, for example a flash-lite one.
];

export const IMAGE_MODELS = [
  "the-exact-name-from-imageModels", // replace this
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Tries each model in order. Only "busy" errors (503) are retried on the same model.
// Timeouts and permanent errors move straight to the next model.
export async function tryModels<T>(
  names: string[],
  run: (name: string) => Promise<T>
): Promise<T> {
  let lastErr: unknown = new Error("No models configured.");

  for (const name of names) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const start = Date.now();
        const result = await run(name);
        console.log(`${name} replied in ${Date.now() - start}ms`);
        return result;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`${name} attempt ${attempt} failed:`, msg);

        const busy = /high demand|overloaded|unavailable|503/i.test(msg);
        if (busy && attempt < 2) {
          await sleep(3000);
          continue;
        }
        break; // timeout or permanent error: go to the next model
      }
    }
  }
  throw lastErr;
}
