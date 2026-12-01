import type { RequestHandler } from "msw";

/** The endpoints the app calls, as tests see them. Override per test with `server.use(…)`. */
export const handlers: RequestHandler[] = [];
