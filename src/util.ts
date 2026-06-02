import 'cross-fetch/polyfill';
import { Cache } from "@raycast/api"
import { client } from "@kulupu-linku/sona/client";

export const cache = new Cache();
const CACHE_EXPIRY_MS = 30 * 24 * 60 * 60 * 1_000; // 30 Days
type CacheEntry = {
  exp: number;
  words: Array<[string, Object]>;
};

export async function fetchWords(): Promise<Array<[string, Object]>> {
  const cached = cache.get("words");

  if (cached) {
    const entry: CacheEntry = JSON.parse(cached);

    if (Date.now() < entry.exp) {
      console.log("Using cached dictionary");
      return entry.words;
    }
  }

  const words = await client().v1.$get()
    .then((v) => v.json())
    .then((words) => (Object.entries(words as Object) as Array<[string, Object]>));
  cache.set("words", JSON.stringify({ exp: Date.now() + CACHE_EXPIRY_MS, words }));

  console.debug("Dictionary cache updated");

  return words;
}

export function sitelenPona(word: string): string {
  return `https://raw.githubusercontent.com/lipu-linku/ijo/main/sitelenpona/sitelen-seli-kiwen/${word}.png`
}

export function sitelenSitelen(word: string): string {
  return `https://nimi.li/api/ss?word=${word}`
}
