import { describe, expect, it } from "vitest";
import { HILFE } from "../src/ui/hilfe-inhalt";
import { MENUE } from "../src/ui/menue";
import { beispielModell } from "../src/ui/hilfe";
import { validateProject } from "../src/core/index";

const bilder = new Set(Object.keys(import.meta.glob("../src/ui/hilfe-bilder/*.png")).map((p) => p.split("/").pop()!.replace(/\.png$/, "")));

describe("Anleitung", () => {
  it("Kapitel-IDs sind eindeutig, jedes Kapitel hat Inhalt", () => {
    const ids = HILFE.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const k of HILFE) expect(k.bloecke.length, k.id).toBeGreaterThan(0);
  });
  it("alle verwendeten Bilder existieren", () => {
    for (const k of HILFE) for (const b of k.bloecke) if (b.t === "bild") expect(bilder.has(b.name), b.name).toBe(true);
  });
  it("alle vorhandenen Bilder werden verwendet", () => {
    const benutzt = new Set<string>(HILFE.flatMap((k) => k.bloecke.flatMap((b) => (b.t === "bild" ? [b.name] : []))));
    for (const n of bilder) expect(benutzt.has(n), n).toBe(true);
  });
  it("Menüpunkt Anleitung (F1) ist vorhanden", () => {
    const hilfe = MENUE.find((g) => g.titel === "Hilfe")!;
    expect(hilfe.eintraege.some((e) => e !== "---" && e.id === "hilfe" && e.kurz === "F1")).toBe(true);
  });
  it("Beispielprojekt ist gültig", () => {
    const m = beispielModell();
    expect(m.dachflaechen[0]!.entwaesserung).toHaveLength(2);
    expect(validateProject(m)).toEqual([]);
  });
});
