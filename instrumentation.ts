import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  const endpoint = process.env.ERROR_REPORTING_WEBHOOK_URL;
  const message = error instanceof Error ? error.message : String(error);
  console.error("Unhandled request error", {
    message,
    route: context.routePath,
    method: request.method,
  });
  if (!endpoint) return;
  try {
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        stack: error instanceof Error ? error.stack : undefined,
        path: request.path.split("?")[0],
        method: request.method,
        context,
        timestamp: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (reportingError) {
    console.error("Request error reporting failed", reportingError);
  }
};
