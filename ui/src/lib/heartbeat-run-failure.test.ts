// @vitest-environment node

import { describe, expect, it } from "vitest";
import type { HeartbeatRun } from "@paperclipai/shared";
import { formatHeartbeatRunFailure } from "./heartbeat-run-failure";

function makeRun(overrides: Partial<HeartbeatRun> = {}): HeartbeatRun {
  return {
    id: "run-1",
    companyId: "company-1",
    agentId: "agent-1",
    invocationSource: "assignment",
    triggerDetail: null,
    status: "failed",
    error: null,
    wakeupRequestId: null,
    exitCode: null,
    signal: null,
    usageJson: null,
    resultJson: null,
    sessionIdBefore: null,
    sessionIdAfter: null,
    logStore: null,
    logRef: null,
    logBytes: null,
    logSha256: null,
    logCompressed: false,
    errorCode: null,
    externalRunId: null,
    stdoutExcerpt: null,
    stderrExcerpt: null,
    contextSnapshot: null,
    startedAt: null,
    finishedAt: null,
    createdAt: new Date("2026-03-12T20:00:00.000Z"),
    updatedAt: new Date("2026-03-12T20:00:00.000Z"),
    ...overrides,
  };
}

describe("formatHeartbeatRunFailure", () => {
  it("rewrites the legacy generic process_lost message when the run never started", () => {
    expect(
      formatHeartbeatRunFailure(
        makeRun({
          errorCode: "process_lost",
          error: "Process lost -- server may have restarted",
        }),
      ),
    ).toBe("Process lost before adapter start. No evidence currently indicates a Paperclip server restart.");
  });

  it("shows the log-aware process_lost message for started runs with transcripts", () => {
    expect(
      formatHeartbeatRunFailure(
        makeRun({
          errorCode: "process_lost",
          error: "Process lost -- server may have restarted",
          startedAt: new Date("2026-03-12T20:00:00.000Z"),
          logRef: "run-logs/company/agent/run.ndjson",
        }),
      ),
    ).toBe("Process lost after adapter start. Partial transcript may be available in the run log.");
  });

  it("prefers specific non-process-lost errors", () => {
    expect(
      formatHeartbeatRunFailure(
        makeRun({
          errorCode: "adapter_failed",
          error: "Process exited with code 2\nextra detail",
        }),
      ),
    ).toBe("Process exited with code 2");
  });
});
