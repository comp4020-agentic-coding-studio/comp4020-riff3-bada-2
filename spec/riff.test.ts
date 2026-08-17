import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { categoryForPosition, setup } from "../main";

// This riff's addition: replacing the abstract adjustable-length chart with
// an aligned comparison between a fixed, realistic example prompt (split
// into chunks) and an illustrative attention-weight bar beside each chunk.
// Same recall model underneath (spec/explainer.test.ts) — these tests cover
// the new hover/focus/select wiring and the category labelling only.

describe("categoryForPosition (drives each row's colour + label)", () => {
  it("calls the very start of a prompt high weight", () => {
    expect(categoryForPosition(0, 9)).toBe("high");
  });

  it("calls the very end of a prompt high weight", () => {
    expect(categoryForPosition(8, 9)).toBe("high");
  });

  it("calls the middle of a prompt low weight — the lost zone", () => {
    expect(categoryForPosition(4, 9)).toBe("low");
  });

  it("never lands outside the three known categories", () => {
    for (const length of [4, 9, 20, 40]) {
      for (let position = 0; position < length; position++) {
        expect(["high", "medium", "low"]).toContain(categoryForPosition(position, length));
      }
    }
  });
});

describe("wiring: prompt chunks aligned with attention bars", () => {
  function mountPage() {
    const dom = new JSDOM(`<!doctype html><html><body>
      <div class="viz-rows">
        <div class="viz-row" data-index="0">
          <button type="button" class="viz-chunk" data-index="0">Chunk zero</button>
          <div class="viz-bar" data-index="0"><span class="viz-bar-value" id="viz-weight-0"></span></div>
        </div>
        <div class="viz-row" data-index="1" data-default="true">
          <button type="button" class="viz-chunk" data-index="1">Chunk one</button>
          <div class="viz-bar" data-index="1"><span class="viz-bar-value" id="viz-weight-1"></span></div>
        </div>
        <div class="viz-row" data-index="2">
          <button type="button" class="viz-chunk" data-index="2">Chunk two</button>
          <div class="viz-bar" data-index="2"><span class="viz-bar-value" id="viz-weight-2"></span></div>
        </div>
      </div>
      <p id="viz-readout"></p>
    </body></html>`);
    setup(dom.window.document);
    return dom.window.document;
  }

  function row(doc: Document, index: number): HTMLElement {
    return doc.querySelector(`.viz-row[data-index="${index}"]`) as HTMLElement;
  }

  it("selects the row marked as the default on load and shows its category in the readout", () => {
    const doc = mountPage();

    expect(row(doc, 1).classList.contains("viz-row-selected")).toBe(true);
    expect(doc.getElementById("viz-readout")?.textContent).toContain("chunk 2 of 3");
    expect(doc.getElementById("viz-readout")?.classList.contains("result-low")).toBe(true);
  });

  it("moves the selection and updates the readout when a different chunk is clicked", () => {
    const doc = mountPage();
    const firstChunk = row(doc, 0).querySelector(".viz-chunk") as HTMLButtonElement;

    firstChunk.click();

    expect(row(doc, 0).classList.contains("viz-row-selected")).toBe(true);
    expect(row(doc, 1).classList.contains("viz-row-selected")).toBe(false);
    expect(doc.getElementById("viz-readout")?.textContent).toContain("chunk 1 of 3");
    expect(doc.getElementById("viz-readout")?.classList.contains("result-high")).toBe(true);
  });

  it("applies a transient hover highlight on focus without disturbing the persisted selection", () => {
    const doc = mountPage();
    const lastChunk = row(doc, 2).querySelector(".viz-chunk") as HTMLButtonElement;

    lastChunk.dispatchEvent(new doc.defaultView!.Event("focus"));
    expect(row(doc, 2).classList.contains("viz-row-hover")).toBe(true);
    expect(row(doc, 1).classList.contains("viz-row-selected")).toBe(true);

    lastChunk.dispatchEvent(new doc.defaultView!.Event("blur"));
    expect(row(doc, 2).classList.contains("viz-row-hover")).toBe(false);
  });

  it("highlights the corresponding chunk row when its attention bar is hovered", () => {
    const doc = mountPage();
    const firstBar = row(doc, 0).querySelector(".viz-bar") as HTMLElement;

    firstBar.dispatchEvent(new doc.defaultView!.Event("mouseenter"));
    expect(row(doc, 0).classList.contains("viz-row-hover")).toBe(true);

    firstBar.dispatchEvent(new doc.defaultView!.Event("mouseleave"));
    expect(row(doc, 0).classList.contains("viz-row-hover")).toBe(false);
  });

  it("keeps the selected row highlighted even while a different row is hovered", () => {
    const doc = mountPage();
    const firstChunk = row(doc, 0).querySelector(".viz-chunk") as HTMLButtonElement;
    firstChunk.click(); // select chunk 0

    const lastBar = row(doc, 2).querySelector(".viz-bar") as HTMLElement;
    lastBar.dispatchEvent(new doc.defaultView!.Event("mouseenter"));

    expect(row(doc, 0).classList.contains("viz-row-selected")).toBe(true);
    expect(row(doc, 2).classList.contains("viz-row-hover")).toBe(true);
  });
});
