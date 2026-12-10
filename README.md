# Boost X Daily — 10 December 2026

Entry for the make.fun bounty
[boost-x-daily-20261210-2000](https://make.fun/bounty/boost-x-daily-20261210-2000):
four quote posts from [@ChangchangL3](https://x.com/ChangchangL3) boosting
make.fun's newest posts on X.

## Files

- `main.ts` — entry program (Node 22, standard library only). It reads
  `POSTS.json`, checks it holds 1–4 well-formed X post addresses with no
  duplicate status id, and copies it byte-for-byte to the output directory.
- `POSTS.json` — the four quote posts (short format, one line).
- `LICENSE` — MIT.

## Test

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
```

Exits 0 and writes `out/POSTS.json` byte-identical to `POSTS.json` on success.
