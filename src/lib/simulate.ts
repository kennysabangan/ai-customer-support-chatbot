const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Yields a prepared answer in word-sized pieces, paced like a live model. */
export async function* streamWords(text: string, signal?: AbortSignal): AsyncGenerator<string> {
  await sleep(350);
  for (const part of text.match(/\s*\S+/g) ?? []) {
    if (signal?.aborted) return;
    yield part;
    await sleep(14 + Math.random() * 20);
  }
}
