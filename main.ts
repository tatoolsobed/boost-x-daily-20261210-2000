// main.ts — entry program for the make.fun bounty
// boost-x-daily-20261210-2000 ("Boost make.fun's newest posts on X").
//
// What it does, and nothing more:
//   1. Reads POSTS.json out of the bot directory
//      (MAKEFUN_BOT_DIR, default /bot).
//   2. Makes sure the file holds a "posts" array of 1 to 4 entries, each a
//      well-formed address of an X post, and that no two entries name the
//      same status id (two spellings of one post still count as one).
//   3. Writes the file byte-for-byte into the output directory
//      (MAKEFUN_OUTPUT_DIR, default /output).
//
// It needs no network and reads no clock. It prints nothing on success and
// exits 0; on any bad input it prints an error and exits non-zero.
//
// Node 22, standard library only.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The hostnames X serves post addresses on.
const HOSTS = new Set([
  "x.com",
  "twitter.com",
  "www.x.com",
  "www.twitter.com",
  "mobile.x.com",
  "mobile.twitter.com",
]);

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Pull the numeric status id out of an X post address, or null when the
// address is not a well-formed one. Accepted shapes:
//   https://x.com/<handle>/status/<digits>
//   https://twitter.com/<handle>/status/<digits>
//   https://x.com/i/web/status/<digits>
// (www. / mobile. hosts included; a query or fragment after the id is
// ignored, since the URL parser keeps it out of the path.)
function statusIdOf(address: unknown): string | null {
  if (typeof address !== "string") return null;

  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (!HOSTS.has(url.hostname.toLowerCase())) return null;

  const parts = url.pathname.split("/").filter((part) => part !== "");
  let id: string | undefined;
  if (parts.length === 3 && parts[0] !== "i" && parts[1] === "status") {
    id = parts[2];
  } else if (
    parts.length === 4 &&
    parts[0] === "i" &&
    parts[1] === "web" &&
    parts[2] === "status"
  ) {
    id = parts[3];
  }
  if (id === undefined || !/^[0-9]+$/.test(id)) return null;
  return id;
}

function run(): void {
  const sourcePath = join(BOT_DIR, "POSTS.json");

  let bytes: Buffer | null = null;
  try {
    bytes = readFileSync(sourcePath);
  } catch (error) {
    fail(`cannot read ${sourcePath}: ${(error as Error).message}`);
  }
  if (bytes === null) fail("unreachable");
  if (bytes.length === 0) fail("POSTS.json is empty");

  let data: unknown;
  try {
    data = JSON.parse(bytes.toString("utf8"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }
  if (typeof data !== "object" || data === null || !("posts" in data)) {
    fail('POSTS.json must be an object holding a "posts" array');
  }
  const posts = (data as { posts: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail('"posts" must be an array of post addresses');
  }
  if (posts.length < 1 || posts.length > 4) {
    fail(`"posts" must name 1 to 4 posts, got ${posts.length}`);
  }

  const seen = new Set<string>();
  for (const address of posts) {
    const id = statusIdOf(address);
    if (id === null) {
      fail(`not a well-formed X post address: ${String(address)}`);
    }
    if (seen.has(id)) {
      fail(`status ${id} is named more than once`);
    }
    seen.add(id);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, "POSTS.json"), bytes);
}

run();
