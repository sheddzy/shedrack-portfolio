// Next.js calls onRequestError when a Server Component, Route Handler or Server Action throws.
export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string }
) {
  // posthog-node's exception capture needs the Node.js runtime
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { getPostHogClient } = await import("@/lib/posthog-server");
    const posthog = getPostHogClient();
    if (!posthog) return;

    await posthog.captureExceptionImmediate(err, {
      properties: {
        request_path: request.path,
        request_method: request.method,
        router_kind: context.routerKind,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    });
  } catch {
    // Error reporting must never break the app's own error handling
  }
}
