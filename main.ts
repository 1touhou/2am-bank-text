import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 179;
const LINE =
  "2:14 AM alert from your account: $176 for a telescope, balance $29.08. Great news — now we can both watch the money disappear in high resolution.";

function validate(line: string): number {
  const charCount = [...line].length;
  if (charCount < 1 || charCount > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} characters, got ${charCount}`);
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be a single line");
  }
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry must not contain control characters");
  }
  if (line !== line.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  return charCount;
}

const charCount = validate(LINE);
const payload = `${LINE}\n`;
mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, payload, "utf8");

// Read back and verify the bytes on disk are exactly the intended entry,
// so a partial or altered write fails loudly instead of scoring as text.
const written = readFileSync(OUTPUT_PATH);
const expectedBytes = Buffer.byteLength(payload, "utf8");
if (written.byteLength !== expectedBytes) {
  throw new Error(
    `read-back byte length mismatch: expected ${expectedBytes}, got ${written.byteLength}`,
  );
}
if (!written.equals(Buffer.from(payload, "utf8"))) {
  throw new Error("read-back content does not match the intended entry");
}

console.log(`wrote ${charCount} characters to ${OUTPUT_PATH}`);
