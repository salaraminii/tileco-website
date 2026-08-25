import "server-only";

import { createServiceClientCore } from "./service-core";

/**
 * Server-only client for narrowly scoped maintenance tasks.
 * Never import this module from a Client Component or expose its key to users.
 */
export function createServiceClient() {
  return createServiceClientCore();
}
