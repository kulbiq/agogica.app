import type { Instrumentation } from "next";

export function register() {}

/** Unhandled errors in server components, route handlers and actions -> PostHog. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { serverError } = await import("@/lib/telemetry");
  await serverError(error, `request ${request.method} ${context.routePath}`, undefined, {
    route_type: context.routeType,
    path: request.path.split("?")[0], // no query strings (tokens, emails)
  });
};
