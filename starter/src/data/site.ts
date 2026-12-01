/** What the site calls itself. Read by the root layout's metadata and the home page. */
export const SITE = {
  name: "Starter",
  description: "A Next.js App Router project set up with the playbook's conventions.",
} as const;

/** What the home page lists about the setup. */
export const STARTER_FEATURES = [
  "Next.js App Router with TypeScript, routes kept thin",
  "Sass modules with BEM inside them, colours as custom properties",
  "Jest through next/jest, Testing Library, and MSW for the network",
  "ARCHITECTURE.md, DECISIONS.md and AGENTS.md from the first commit",
] as const;
