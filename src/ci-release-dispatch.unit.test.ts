import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

// A merge made with the workflow token starts no push run, so the only way such a commit is ever released is a workflow_dispatch of ci.yml that reaches the release jobs.
const workflow: {
  on: Record<string, unknown>;
  jobs: Record<string, { if?: string }>;
} = parse(
  readFileSync(
    join(import.meta.dirname, "..", ".github", "workflows", "ci.yml"),
    "utf-8",
  ),
);

describe("releasing a bot-merged commit", () => {
  it("accepts a dispatch", () => {
    expect(Object.keys(workflow.on)).toContain("workflow_dispatch");
  });

  it.each(["release", "documentation"])(
    "runs the %s job on a dispatch of main",
    (job) => {
      expect(workflow.jobs[job].if).toBe(
        "github.ref == 'refs/heads/main' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')",
      );
    },
  );
});
