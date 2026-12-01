/**
 * @jest-environment node
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const SRC = join(__dirname, "../..");

/** Every source file of the app that isn't a test. */
function listSources(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : listSources(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function isClientFile(text: string): boolean {
  return /^\s*["']use client["']/.test(text);
}

/** `export const NAME` lines of a file, as "path: NAME". */
function listExportedValues(path: string, text: string): string[] {
  return [...text.matchAll(/^export const (\w+)/gm)].map(([, name]) => `${relative(SRC, path)}: ${name}`);
}

// A server component that imports a value from a "use client" file gets a reference to hand
// to the browser, not the value. No error, no log, and Jest can't see it, since here every
// file is just a module. A value both sides read lives in src/data.
describe("a value the server and the browser both read", () => {
  const sources = listSources(SRC).map((path) => ({ path, text: readFileSync(path, "utf8") }));

  it("is never exported from a client file", () => {
    const clientFiles = sources.filter(({ text }) => isClientFile(text));

    expect(clientFiles.flatMap(({ path, text }) => listExportedValues(path, text))).toEqual([]);
  });

  it("finds the files it is checking", () => {
    // If the folder moved, the check above would pass by looking at nothing.
    expect(sources.length).toBeGreaterThan(3);
    const sample = '"use client";\nexport const COOKIE = "c";\n';

    expect(isClientFile(sample)).toBe(true);
    expect(listExportedValues(join(SRC, "x.ts"), sample)).toEqual(["x.ts: COOKIE"]);
  });
});
