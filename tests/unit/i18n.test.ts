import { expect, test } from "bun:test";
import { detectLocale, getDictionary } from "@/lib/i18n";

test("Accept-Language: the best supported language by quality, else English", () => {
  for (const [header, locale] of [
    [null, "en"],
    ["", "en"],
    ["pl-PL,pl;q=0.9,en;q=0.8", "pl"],
    ["en-US,en;q=0.9,pl;q=0.8", "en"],
    ["de-DE,pl;q=0.7,en;q=0.5", "pl"], // first supported by quality
    ["de,fr", "en"], // nothing supported
    ["en;q=0.5,pl;q=0.9", "pl"], // quality beats order
    ["pl;q=0, en;q=0.1", "en"], // q=0 means "not Polish"
    ["pl;q=abc,en", "en"], // a malformed quality is ignored, not sorted as NaN
  ] as const) {
    expect([header, detectLocale(header)]).toEqual([header, locale]);
  }
});

test("both dictionaries are complete: no empty strings, same list lengths, same {placeholders}", () => {
  // TypeScript checks the keys; this checks what it can't.
  const walk = (value: unknown, path: string, out: { empty: string[]; lengths: Record<string, number>; holes: Record<string, string> }) => {
    if (typeof value === "string") {
      if (!value.trim()) out.empty.push(path);
      const holes = value.match(/\{\w+\}/g);
      if (holes) out.holes[path] = holes.sort().join();
    } else if (Array.isArray(value)) {
      out.lengths[path] = value.length;
      value.forEach((v, i) => walk(v, `${path}[${i}]`, out));
    } else if (typeof value === "object" && value) {
      for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`, out);
    }
    return out;
  };
  const en = walk(getDictionary("en"), "", { empty: [], lengths: {}, holes: {} });
  const pl = walk(getDictionary("pl"), "", { empty: [], lengths: {}, holes: {} });
  expect([en.empty, pl.empty]).toEqual([[], []]);
  expect(pl.lengths).toEqual(en.lengths);
  expect(pl.holes).toEqual(en.holes);
});
