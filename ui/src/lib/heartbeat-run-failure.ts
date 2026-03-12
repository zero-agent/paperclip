import type { HeartbeatRun } from "@paperclipai/shared";

function firstNonEmptyLine(value: string | null | undefined): string | null {
  if (!value) return null;
  const line = value.split("\n").map((chunk) => chunk.trim()).find(Boolean);
  return line ?? null;
}

function describeProcessLostRun(run: HeartbeatRun): string {
  if (!run.startedAt) {
    return "Process lost before adapter start. No evidence currently indicates a Paperclip server restart.";
  }

  if (run.logRef) {
    return "Process lost after adapter start. Partial transcript may be available in the run log.";
  }

  return "Process lost after adapter start, before any transcript was persisted.";
}

export function formatHeartbeatRunFailure(run: HeartbeatRun): string {
  const firstErrorLine = firstNonEmptyLine(run.error);
  if (run.errorCode === "process_lost" && (!firstErrorLine || firstErrorLine === "Process lost -- server may have restarted")) {
    return describeProcessLostRun(run);
  }

  return firstErrorLine ?? firstNonEmptyLine(run.stderrExcerpt) ?? "Run exited with an error.";
}
