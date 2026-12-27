/// <reference path="../.astro/types.d.ts" />
/// <reference types="@cloudflare/workers-types/latest" />

import type { Runtime } from "@astrojs/cloudflare";
import type { users } from "@/db/schema";

type CurrentUser = typeof users.$inferSelect;
type CloudflareBindings = { DB: D1Database; BUCKET: R2Bucket };

declare global {
  namespace App {
    interface Locals extends Runtime<CloudflareBindings> {
      currentUser?: CurrentUser;
    }
  }

  interface Window {
    gtag?: (command: string, name: string, parameters: Record<string, unknown>) => void;
  }

  interface ImportMetaEnv {
    readonly DB: D1Database;
    readonly BUCKET: R2Bucket;
  }
}
