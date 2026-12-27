import { App } from "astro/app";
import type { SSRManifest } from "astro";
import type { Response as CloudflareResponse, ExecutionContext, ExportedHandler, ExportedHandlerFetchHandler, ScheduledController } from "@cloudflare/workers-types";
import { handle } from "@astrojs/cloudflare/handler";

import { publishDueScheduledPostsByBinding } from "@/lib/publishing";

type WorkerEnv = {
    DB: D1Database;
    ASSETS: {
        fetch: (request: Request | string) => Promise<Response>;
    };
};

export function createExports(manifest: SSRManifest) {
    const app = new App(manifest);

    return {
        default: {
            fetch(request: Parameters<ExportedHandlerFetchHandler<WorkerEnv>>[0], env: WorkerEnv, ctx: ExecutionContext) {
                // Astro exposes the platform Response as the DOM type; Workers uses the same runtime object with additional type declarations.
                return handle(manifest, app, request, env, ctx) as unknown as Promise<CloudflareResponse>;
            },
            async scheduled(controller: ScheduledController, env: WorkerEnv, ctx: ExecutionContext) {
                ctx.waitUntil(
                    (async () => {
                        const result = await publishDueScheduledPostsByBinding(
                            env.DB,
                            new Date(controller.scheduledTime),
                            { triggerType: "cron", triggerLabel: controller.cron }
                        );

                        console.log(
                            `[scheduled-publish] cron=${controller.cron} published=${result.publishedCount} slugs=${result.slugs.join(",")}`
                        );
                    })()
                );
            },
        } satisfies ExportedHandler<WorkerEnv>,
    };
}
