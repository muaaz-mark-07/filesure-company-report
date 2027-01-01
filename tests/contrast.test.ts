import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const block = (selector: string) => css.slice(css.indexOf(`${selector} {`)).split("}")[0]!;
const tokens = (text: string) => Object.fromEntries([...text.matchAll(/--([\w-]+): (#[0-9a-f]{3,6})/g)].map((m) => [m[1]!, m[2]!.length === 4 ? m[2]!.replace(/[0-9a-f]/g, "$&$&") : m[2]!]));
const t = tokens(block(":root"));

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
};
const atLeast = (limit: number, front: string, back: string) => expect(contrast(front, back), `${front} on ${back}`).toBeGreaterThanOrEqual(limit);

describe("colours meet WCAG AA", () => {
  test("text on every foundation surface", () => {
    for (const back of [t.page!, t.surface!, t["surface-2"]!]) for (const front of [t.ink!, t.muted!, t.navy!, t.cobalt!]) atLeast(4.5, front, back);
    for (const back of [t.navy!, t["navy-deep"]!]) atLeast(4.5, t["on-navy"]!, back);
  });
  test("each section’s text, links and mark", () => {
    for (const name of ["overview", "financials", "timeline", "quality", "filings", "method"]) {
      const s = tokens(block(`.${name}`));
      for (const front of [s["sec-ink"]!, t.ink!, t.navy!, t.cobalt!, t.muted!]) atLeast(4.5, front, s["sec-tint"]!);
      atLeast(4.5, s["sec-ink"]!, t.surface!);
      atLeast(4.5, t.surface!, s.sec!);
    }
  });
  test("statuses on their own background and on white", () => {
    for (const name of ["review", "danger", "info", "done", "neutral"]) { atLeast(4.5, t[name]!, t[`${name}-wash`]!); atLeast(4.5, t[name]!, t.surface!); }
  });
  test("control outlines, chart bars and markers", () => {
    for (const name of ["control", "source-line", "review-line", "revenue", "profit", "loss"]) atLeast(3, t[name]!, t.surface!);
    atLeast(3, t.control!, t.page!);
    atLeast(3, t.sky!, t["navy-deep"]!);
    for (const bar of [t.revenue!, t.profit!, t.loss!]) for (const back of [t["review-wash"]!, tokens(block(".financials"))["sec-tint"]!]) atLeast(3, bar, back);
  });
});
