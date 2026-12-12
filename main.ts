// Funniest Loading Screen Tip for Real Life Wins
//
// A real loading tip is fake-helpful: it pretends to teach you
// the game while quietly judging how you play it. So this one
// opens with the polite imperative every loading screen uses --
// replace the empty toilet roll -- and then turns once: the
// next person is you. The chore is the smallest one in adult
// life, the indignity is universal, and the sting is aimed at
// the only person who could have prevented it. "Betrayal" is
// the verdict, saved for the last word, because past you
// really did leave present you stranded. No setup beyond the
// empty roll, no explaining the joke.
//
// Drafted from eight candidates (see candidates.md) with the
// Lu Xun, Zhang Xuefeng, Feynman and Trump perspective skills
// plus meme_lookup collision checks (no meme term is used).
// Revised twice: the 20-word draft said "when it runs out" and
// "future you"; revision 1 cut both for "empty" and plain
// "you" but explained the turn with "because"; revision 2
// swapped in a semicolon so the turn lands unannounced, for
// the final 17 words / 96 characters. Pure ASCII, so chars and
// bytes coincide, which also helps the fewer-bytes tie-break.
//
// This program writes that line verbatim to
// $MAKEFUN_OUTPUT_DIR/entry.txt, falling back to /output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Tip: Replace the empty toilet roll; the next person is you, and you will remember this betrayal.";

// Gate from the official kit: UTF-8 text, 1 to 160 characters,
// not only whitespace. The judge brief adds: one sentence, at
// most 25 words.
const SHORTEST = 1;
const LONGEST = 160;
const MOST_WORDS = 25;

// The constant must already be tidy: single spaces, no stray
// newline. If a later edit smuggles one in, fail loudly rather
// than silently "fixing" it, so checked == written, always.
const tidied = ENTRY.replace(/\r\n?/g, "\n").replace(/\s+/g, " ").trim();
if (tidied !== ENTRY) {
  throw new Error("entry constant is not in tidied form; edit it, do not patch it at runtime");
}

// Count code points by spreading the string, not UTF-16 units
// or bytes.
const charCount = [...tidied].length;
if (charCount < SHORTEST || charCount > LONGEST) {
  throw new Error(`entry is ${charCount} characters, gate allows ${SHORTEST}-${LONGEST}`);
}
if (tidied.trim().length === 0 || /[\r\n]/.test(tidied)) {
  throw new Error("entry must be a single non-blank line");
}

// Judge-brief shape: at most 25 words and exactly one sentence
// (one terminal period, at the end; the colon after "Tip" and
// the semicolon do not end a sentence).
const wordCount = tidied.split(" ").length;
if (wordCount > MOST_WORDS) {
  throw new Error(`entry is ${wordCount} words, brief allows at most ${MOST_WORDS}`);
}
const sentenceEnders = tidied.match(/[.!?]/g) ?? [];
if (sentenceEnders.length !== 1 || !tidied.endsWith(".")) {
  throw new Error("entry must be exactly one sentence ending in a period");
}

// Pin the exact polished size: 96 chars / 96 bytes / 17 words.
// Any future edit must be deliberate, not accidental drift.
const EXPECTED_CHARS = 96;
const EXPECTED_BYTES = 96;
const EXPECTED_WORDS = 17;
if (
  charCount !== EXPECTED_CHARS ||
  Buffer.byteLength(tidied, "utf8") !== EXPECTED_BYTES ||
  wordCount !== EXPECTED_WORDS
) {
  throw new Error(
    `entry is ${charCount} chars / ${Buffer.byteLength(tidied, "utf8")} bytes / ${wordCount} words, ` +
      `expected ${EXPECTED_CHARS} / ${EXPECTED_BYTES} / ${EXPECTED_WORDS}`,
  );
}

// Write only to the output directory, never into the
// repository, so the program runs unchanged from a read-only
// mount.
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(targetDir, { recursive: true });
const targetPath = join(targetDir, "entry.txt");
writeFileSync(targetPath, tidied, "utf8");

// Verify after write: read back and compare raw bytes exactly,
// with no trailing newline -- the entry is one line, not a
// file that happens to contain one.
const onDisk = readFileSync(targetPath);
const expected = Buffer.from(tidied, "utf8");
if (!onDisk.equals(expected)) {
  throw new Error("read-back mismatch: entry.txt is not the entry byte for byte");
}
if (onDisk.length > 0 && onDisk[onDisk.length - 1] === 0x0a) {
  throw new Error("entry.txt must not end with a newline");
}

console.log(
  `entry.txt written: ${charCount} chars, ${expected.length} bytes, ${wordCount} words -> ${targetPath}`,
);
