import { describe, expect, it } from "vitest";
import { accuracyForPosition, curveForLength } from "../main";

// The illustrative positional-weighting model behind the prompt/attention-bar
// comparison in main.ts. These tests describe the shape of the curve, not
// any particular markup, so they hold regardless of how it's displayed.

describe("recall model (the shape the interaction is built on)", () => {
  it("recalls the start and end of a context better than the middle", () => {
    const length = 20;
    const start = accuracyForPosition(0, length);
    const middle = accuracyForPosition(10, length);
    const end = accuracyForPosition(length - 1, length);

    expect(start).toBeGreaterThan(middle);
    expect(end).toBeGreaterThan(middle);
  });

  // Was "is symmetric around the middle of the context" — that asserted a
  // clean U the paper doesn't actually show. Liu et al.'s figures have
  // primacy (start) recall edging out recency (end) recall; a truly
  // symmetric model was the bug, not a simplification worth keeping.
  it("recalls the start slightly better than the end, matching the paper's primacy-over-recency asymmetry", () => {
    const length = 21;
    const start = accuracyForPosition(0, length);
    const end = accuracyForPosition(length - 1, length);
    expect(start).toBeGreaterThan(end);
  });

  it("gets harder — a lower peak and a deeper dip — as the context grows", () => {
    const short = curveForLength(6);
    const long = curveForLength(36);

    expect(Math.max(...long)).toBeLessThan(Math.max(...short));
    expect(Math.min(...long)).toBeLessThan(Math.min(...short));
  });

  it("stays within a plausible 0..1 recall range at any length", () => {
    for (const length of [4, 10, 20, 40]) {
      for (const accuracy of curveForLength(length)) {
        expect(accuracy).toBeGreaterThanOrEqual(0);
        expect(accuracy).toBeLessThanOrEqual(1);
      }
    }
  });
});
