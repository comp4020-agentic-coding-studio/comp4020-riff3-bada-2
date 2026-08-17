// The core mechanic: given where a chunk sits in a prompt and how many
// chunks the prompt has, estimate an illustrative positional attention
// weight for it. This is a hand-tuned model of the U-shaped "lost in the
// middle" effect (Liu et al. 2023, https://arxiv.org/abs/2307.03172) — not
// a reproduction of the paper's own numbers, and not real attention
// weights measured from any model. See the caveat in index.html.

/** Illustrative weight (0..1) for a chunk at `position` (0-based) in a prompt of `length` chunks. */
export function accuracyForPosition(position: number, length: number): number {
  const normalized = length <= 1 ? 0.5 : position / (length - 1);
  const shapeU = 1 - 4 * normalized * (1 - normalized); // 1 at either edge, 0 at the exact middle
  // Liu et al.'s own figures show an asymmetric U: recall at the very start
  // (primacy) edges out recall at the very end (recency), not an equal dip
  // on both sides — this discount keeps the start at full strength
  // (normalized=0) and tempers the end (normalized=1) a little.
  const recencyDiscount = 1 - 0.1 * normalized;
  const edgeBoost = shapeU * recencyDiscount;
  const peak = clamp(0.95 - 0.004 * length, 0.6, 0.95);
  const floor = clamp(0.75 - 0.012 * length, 0.15, 0.75);
  return floor + (peak - floor) * edgeBoost;
}

/** The full weight curve across every position in a prompt of `length` chunks. */
export function curveForLength(length: number): number[] {
  return Array.from({ length }, (_, position) => accuracyForPosition(position, length));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export type RecallCategory = "high" | "medium" | "low";

/**
 * Where a position's weight falls relative to the *current* curve's own
 * best and worst case, not a fixed percentage — the U-shape's floor and
 * peak both shift with prompt length (see `accuracyForPosition`), so a
 * fixed threshold like "under 50% is low" would stop meaning "the lost
 * zone" once the prompt got long enough to drag the whole curve down.
 */
export function categoryForPosition(position: number, length: number): RecallCategory {
  const curve = curveForLength(length);
  const min = Math.min(...curve);
  const max = Math.max(...curve);
  const range = max - min;
  const t = range === 0 ? 1 : (accuracyForPosition(position, length) - min) / range;
  if (t >= 0.66) return "high";
  if (t >= 0.33) return "medium";
  return "low";
}

function categoryLabel(category: RecallCategory): string {
  if (category === "high") return "high";
  if (category === "medium") return "medium";
  return "low — Lost Zone";
}

function toPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/**
 * Wires the prompt-chunk / attention-bar rows to the readout: hovering or
 * focusing a chunk's button or its bar highlights both (transient); clicking
 * or activating a chunk's button selects it (persistent) and updates the
 * readout with its position and illustrative weight. Exported so tests can
 * drive it against a JSDOM document without a real browser.
 */
export function setup(doc: Document): void {
  const rows = Array.from(doc.querySelectorAll<HTMLElement>(".viz-row"));
  const readout = doc.getElementById("viz-readout");
  if (rows.length === 0 || !readout) return;

  const length = rows.length;
  const defaultIndex = rows.findIndex((row) => row.dataset.default === "true");
  let selectedIndex = defaultIndex >= 0 ? defaultIndex : Math.floor((length - 1) / 2);
  let hoverIndex: number | null = null;

  function applyHighlight(): void {
    const active = hoverIndex ?? selectedIndex;
    rows.forEach((row, index) => {
      row.classList.toggle("viz-row-hover", index === active);
      row.classList.toggle("viz-row-selected", index === selectedIndex);
    });
  }

  function select(index: number): void {
    if (!readout) return;
    selectedIndex = index;
    const accuracy = accuracyForPosition(index, length);
    const category = categoryForPosition(index, length);
    readout.textContent = `Selected: chunk ${index + 1} of ${length} — illustrative weight ${toPercent(accuracy)} — ${categoryLabel(category)}.`;
    readout.classList.remove("result-high", "result-medium", "result-low");
    readout.classList.add(`result-${category}`);
    applyHighlight();
  }

  function hover(index: number | null): void {
    hoverIndex = index;
    applyHighlight();
  }

  rows.forEach((row, index) => {
    const chunkButton = row.querySelector<HTMLButtonElement>(".viz-chunk");
    const bar = row.querySelector<HTMLElement>(".viz-bar");
    chunkButton?.addEventListener("click", () => select(index));
    chunkButton?.addEventListener("mouseenter", () => hover(index));
    chunkButton?.addEventListener("mouseleave", () => hover(null));
    chunkButton?.addEventListener("focus", () => hover(index));
    chunkButton?.addEventListener("blur", () => hover(null));
    bar?.addEventListener("mouseenter", () => hover(index));
    bar?.addEventListener("mouseleave", () => hover(null));
  });

  select(selectedIndex);
}

if (typeof document !== "undefined") {
  setup(document);
}
