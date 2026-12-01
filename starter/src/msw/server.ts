import { setupServer } from "msw/node";

import { handlers } from "./handlers";

/** Stands in for the network in tests. Started and reset in jest.setup.ts. */
export const server = setupServer(...handlers);
