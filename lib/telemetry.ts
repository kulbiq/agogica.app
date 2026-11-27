import { after } from "next/server";
import { PostHog } from "posthog-node";

/**
 * Server-side error tracking and funnel events (PostHog EU Cloud). Sent after the
 * response (next/server `after`) so no request waits on it; a no-op without
 * NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN. Distinct ids are account ids (pseudonymous)
 * or "anonymous"; never put emails or names in properties.
 */
const HOST = process.env.POSTHOG_HOST ?? "https://eu.i.posthog.com";
let client: PostHog | null | undefined;

function getClient(): PostHog | null {
  if (client !== undefined) return client;
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  if (!token && process.env.NODE_ENV === "development") {
    console.error(
      "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
    );
  }
  client = token ? new PostHog(token, { host: HOST, flushAt: 1, flushInterval: 0 }) : null;
  return client;
}

type Props = Record<string, string | number | boolean | null | undefined>;

/** Runs `send` after the response when inside a request, else right away (awaited by the caller). */
function schedule(send: () => Promise<unknown>): Promise<unknown> {
  try {
    after(() => send().catch(() => {}));
    return Promise.resolve();
  } catch {
    return send().catch(() => {}); // outside a request scope (instrumentation hook)
  }
}

/** An error worth fixing (also logged to the console as before). */
export function serverError(error: unknown, context: string, distinctId?: string, properties?: Props) {
  const err = error instanceof Error ? error : new Error(String(error));
  console.error(`[${context}]`, err.message);
  const ph = getClient();
  if (!ph) return;
  return schedule(() => ph.captureExceptionImmediate(err, distinctId, { context, ...properties }));
}
