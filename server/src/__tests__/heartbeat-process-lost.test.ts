import { describe, expect, it } from "vitest";
import { describeProcessLostRun } from "../services/heartbeat.ts";

describe("describeProcessLostRun", () => {
  it("classifies runs without a start time as lost before start", () => {
    expect(
      describeProcessLostRun({
        startedAt: null,
        logRef: null,
      }),
    ).toEqual({
      message:
        "Process lost before adapter start. The child process disappeared before Paperclip recorded a start time. This does not confirm a server restart.",
      phase: "before_start",
    });
  });

  it("classifies runs with a persisted log as lost after start with transcript", () => {
    expect(
      describeProcessLostRun({
        startedAt: new Date("2026-03-12T20:00:00.000Z"),
        logRef: "run-logs/company/agent/run.ndjson",
      }),
    ).toEqual({
      message:
        "Process lost after adapter start. Partial transcript may be available in the run log. This does not confirm a server restart.",
      phase: "after_start_with_log",
    });
  });

  it("classifies started runs without a log as lost after start before transcript", () => {
    expect(
      describeProcessLostRun({
        startedAt: new Date("2026-03-12T20:00:00.000Z"),
        logRef: null,
      }),
    ).toEqual({
      message:
        "Process lost after adapter start, before any transcript was persisted. This does not confirm a server restart.",
      phase: "after_start_without_log",
    });
  });
});
