import { readFile } from "node:fs/promises";
import path from "node:path";

/** Loads local-only configuration for CLI commands without echoing any values. */
export async function loadLocalImageEnvironment() {
  try {
    const contents = await readFile(path.join(process.cwd(), ".env.local"), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match || process.env[match[1]] !== undefined) continue;
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  } catch {
    // Shell-provided environment variables remain supported.
  }
}
