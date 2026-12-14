import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { resourceFromAttributes } from "@opentelemetry/resources";

// Dedicated logger for PostHog Logs. Only lines emitted through emitPostHogLog() are exported;
// the app's existing console output and loggers are not attached to this exporter.
// To route more logs into PostHog, call emitPostHogLog() (or getPostHogLogger()) from those call sites.
let loggerProvider: LoggerProvider | null = null;
let logger: Logger | null = null;
let hasWarnedMissingToken = false;

function getPostHogLogger(): Logger | null {
  if (logger) return logger;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!token) {
    if (!hasWarnedMissingToken && process.env.NODE_ENV !== "production") {
      hasWarnedMissingToken = true;
      console.warn(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
      );
    }
    return null;
  }

  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com").replace(/\/+$/, "");

  // The logger is taken from this provider directly, not from the global `logs` API.
  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "shedrack-portfolio" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          timeoutMillis: 3000,
        }),
      }),
    ],
  });
  logger = loggerProvider.getLogger("shedrack-portfolio");
  return logger;
}

export function emitPostHogLog(
  severity: "info" | "warn" | "error",
  body: string,
  attributes: Record<string, string | number | boolean> = {}
): void {
  try {
    const severityNumber =
      severity === "error" ? SeverityNumber.ERROR : severity === "warn" ? SeverityNumber.WARN : SeverityNumber.INFO;
    getPostHogLogger()?.emit({ body, severityNumber, severityText: severity.toUpperCase(), attributes });
  } catch {
    // Logging must never break the app's own work
  }
}

// Route handlers are torn down per invocation; call this from after() so delivery never delays the response.
export async function flushPostHogLogs(): Promise<void> {
  try {
    await loggerProvider?.forceFlush();
  } catch {
    // Ignore delivery failures
  }
}
