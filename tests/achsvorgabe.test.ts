import { describe, expect, it } from "vitest";
import {
  achseVon, ausfuehren, computeAnschluesse, computeCatchments, computeSlope, createProject, kopiereDachflaechen, loadRulePack, layoutInsulation,
  modellFuerVariante, neuerVerlauf, parseProjekt, projektAusModell, rueckgaengig, runChecks, serializeProjekt, setzeAblaufAchse,
  setzeAchsvorgabe, validateProjekt,
  type Achsvorgabe, type DachGefaelle, type Dachflaeche, type DaemmplattenPack, type Entwaesserung, type Kontur, type ProjectModel, type Vec2,
} from "../src/core/index";

const pt = (id: string, x: number, y: number) => ({ id, x, y });
const rechteck = (w: number, h: number): Kontur => [pt("k1", 0, 0), pt("k2", w, 0), pt("k3", w, h), pt("k4", 0, h)];
const gully = (id: string, x: number, y: number, z = 0, achseGrad?: number): Entwaesserung =>
  ({ id, art: "gully", name: id, typ: null, position: { x, y }, z, ...(achseGrad !== undefined ? { achseGrad } : {}) });

function projekt(dach: Partial<Dachflaeche> & Pick<Dachflaeche, "kontur" | "entwaesserung">, gefaelle = 0.02): ProjectModel {
  const d: Dachflaeche = { id: "d1", name: "Dach", typ: "dach", aufbauten: [], zonen: [], vorgaben: {}, attika: [], tuerschwellen: [], ...dach };
  return { ...createProject("Test", "2026-01-01T00:00:00Z"), gefaelleStandard: gefaelle, dachflaechen: [d] };
}
const erstes = (m: ProjectModel): DachGefaelle => computeSlope(m).dachflaechen[0]!;
const mitVorgabe = (v: Achsvorgabe | undefined, e = [gully("g1", 3, 2)], kontur = rechteck(20, 10)) =>
  projekt({ kontur, entwaesserung: e, ...(v ? { achsvorgabe: v } : {}) });
/** Winkel einer Richtung in Grad, mod `m`. */
const winkel = (v: Vec2, m: number) => ((((Math.atan2(v.y, v.x) * 180) / Math.PI) % m) + m) % m;
const nahMod = (a: number, b: number, m: number, tol = 1e-6) => { const d = Math.abs(a - b) % m; return Math.min(d, m - d) <= tol; };
const flaeche = (g: DachGefaelle) => g.facetten.reduce((s, f) => s + f.flaeche, 0);
const endlich = (x: unknown): boolean => JSON.stringify(x, (_k, v) => {
  if (typeof v === "number" && !Number.isFinite(v)) throw new Error(`nicht endlich: ${v}`);
  return v as unknown;
}) !== undefined;

describe("achseVon", () => {
  const k = rechteck(20, 10);
  it("auto/fehlend = bisherige Dachachse (eingerastet)", () => {
    expect(achseVon({ kontur: k })).toEqual({ achse: { x: 1, y: 0 }, grad: 0, fallback: false });
    expect(achseVon({ kontur: k, achsvorgabe: { modus: "auto" } })).toEqual(achseVon({ kontur: k }));
  });
  it("winkel: mod 90° (10° ≡ 100° ≡ −80° ≡ 370°), ohne Einrasten", () => {
    const a = achseVon({ kontur: k, achsvorgabe: { modus: "winkel", grad: 10 } });
    expect(a.grad).toBeCloseTo(10, 12);
    for (const g of [100, -80, 370]) expect(achseVon({ kontur: k, achsvorgabe: { modus: "winkel", grad: g } }).achse).toEqual(a.achse);
    expect(achseVon({ kontur: k, achsvorgabe: { modus: "winkel", grad: 0.1 } }).grad).toBeCloseTo(0.1, 12); // nicht eingerastet
    expect(achseVon({ kontur: k, achsvorgabe: { modus: "winkel", grad: 90 } }).achse).toEqual({ x: 1, y: 0 });
  });
  it("kante: parallel zur Konturkante, folgt dem Verschieben eines Punkts", () => {
    const v: Achsvorgabe = { modus: "kante", kanteId: "k2" }; // k2 → k3
    expect(achseVon({ kontur: k, achsvorgabe: v }).grad).toBe(0);
    const schief = k.map((p) => (p.id === "k3" ? { ...p, x: 20 + 10 * Math.tan(Math.PI / 9) } : p)); // Kante um 20° aus der Senkrechten
    expect(achseVon({ kontur: schief, achsvorgabe: v }).grad).toBeCloseTo(70, 9);
  });
  it("kante fehlt → Auto mit fallback", () => {
    expect(achseVon({ kontur: k, achsvorgabe: { modus: "kante", kanteId: "weg" } })).toEqual({ ...achseVon({ kontur: k }), fallback: true });
  });
});

describe("Gefälle mit Achsvorgabe", () => {
  it("Auto == bisheriges Ergebnis (Regression)", () => {
    const ohne = computeSlope(mitVorgabe(undefined));
    expect(computeSlope(mitVorgabe({ modus: "auto" }))).toEqual(ohne);
    expect(ohne.dachflaechen[0]!.achseGrad).toBe(0);
  });

  it("θ ≡ θ + 90° (identisches Ergebnis)", () => {
    const a = erstes(mitVorgabe({ modus: "winkel", grad: 30 }));
    expect(erstes(mitVorgabe({ modus: "winkel", grad: 120 }))).toEqual(a);
    expect(erstes(mitVorgabe({ modus: "winkel", grad: -60 }))).toEqual(a);
  });

  it("Rechteck + Gully im Eck, θ = 30°: Kehlen bei 75°/165°, Facetten fallen mit s senkrecht zur Seite", () => {
    const s = 0.02;
    const g = erstes(mitVorgabe({ modus: "winkel", grad: 30 }));
    expect(g.achseGrad).toBeCloseTo(30, 9);
    const kehlen = g.linien.filter((l) => l.art === "kehle");
    expect(kehlen.length).toBeGreaterThanOrEqual(3);
    for (const l of kehlen) {
      const w = winkel({ x: l.bis.x - l.von.x, y: l.bis.y - l.von.y }, 180);
      expect(nahMod(w, 75, 180, 1e-6) || nahMod(w, 165, 180, 1e-6), `Kehle ${w}°`).toBe(true);
    }
    expect(g.linien.filter((l) => l.art === "grat")).toHaveLength(0);
    expect(flaeche(g)).toBeCloseTo(200, 3);
    for (const f of g.facetten) {
      expect(f.gefaelle).toBeCloseTo(s, 12);
      expect(nahMod(winkel(f.fallrichtung, 90), 30, 90, 1e-9)).toBe(true);
    }
    const tp = g.koten.find((k) => k.art === "ablauf")!;
    expect(tp.kote).toBe(0);
  });

  it("Vorgabe kante: Ergebnis = Winkelvorgabe der Kante; fehlende Kante → Auto + Hinweis", () => {
    const k = rechteck(20, 10).map((p) => (p.id === "k3" ? { ...p, x: 23 } : p));
    const r = erstes(mitVorgabe({ modus: "kante", kanteId: "k2" }, undefined, k));
    const grad = (Math.atan2(10, 3) * 180) / Math.PI;
    expect(r.achseGrad).toBeCloseTo(grad, 9);
    expect(r.facetten).toEqual(erstes(mitVorgabe({ modus: "winkel", grad }, undefined, k)).facetten);

    const weg = computeSlope(mitVorgabe({ modus: "kante", kanteId: "geloescht" }));
    expect(weg.hinweise.map((h) => h.code)).toContain("achse-kante-fehlt");
    expect(weg.dachflaechen).toEqual(computeSlope(mitVorgabe(undefined)).dachflaechen);
  });

  it("achseGrad je Ablauf (zwei Gullys, einer abweichend): gültig, ohne NaN, Höhen = z, Flächensumme, Hinweis", () => {
    const m = mitVorgabe(undefined, [gully("g1", 5, 5, 0), gully("g2", 15, 5, 0.01, 25)]);
    const r = computeSlope(m);
    const g = r.dachflaechen[0]!;
    expect(endlich(r)).toBe(true);
    expect(g.facetten.length).toBeGreaterThan(0);
    expect(flaeche(g)).toBeCloseTo(200, 3);
    expect(g.koten.find((k) => k.position.x === 5 && k.position.y === 5)?.kote).toBe(0);
    expect(g.koten.find((k) => k.position.x === 15 && k.position.y === 5)?.kote).toBeCloseTo(0.01, 12);
    expect(g.feld.quellen.find((q) => q.ablaufId === "g2")!.achse.x).toBeCloseTo(Math.cos((25 * Math.PI) / 180), 12);
    expect(g.linien.some((l) => l.art === "grat")).toBe(true);
    const h = r.hinweise.filter((x) => x.code === "achsen-abweichend");
    expect(h).toHaveLength(1);
    expect(h[0]!.meldung).toMatch(/Achsen benachbarter Abläufe weichen ab/);
    // Folgeberechnungen bleiben endlich.
    expect(endlich(computeCatchments(m, r))).toBe(true);
    expect(endlich(computeAnschluesse(m, r, []))).toBe(true);
    expect(() => runChecks(m, { slope: r }, [])).not.toThrow();
    const kat = katalog();
    expect(endlich(layoutInsulation(m, computeSlope(m, { daemmdickeTiefpunktStandard: 20 }), kat))).toBe(true);
    // Gleiche Achse → kein Hinweis.
    const gleich = computeSlope(mitVorgabe(undefined, [gully("g1", 5, 5), gully("g2", 15, 5, 0, 90)]));
    expect(gleich.hinweise.filter((x) => x.code === "achsen-abweichend")).toHaveLength(0);
    expect(gleich.dachflaechen).toEqual(computeSlope(mitVorgabe(undefined, [gully("g1", 5, 5), gully("g2", 15, 5)])).dachflaechen);
  });
});

const packTexte = import.meta.glob("../rulepacks/*/pack.json", { eager: true, query: "?raw", import: "default" }) as Record<string, string>;
function katalog(): DaemmplattenPack {
  const r = loadRulePack(JSON.parse(packTexte["../rulepacks/daemmplatten/pack.json"]!));
  if (!r.ok) throw new Error(JSON.stringify(r.fehler));
  return r.pack as DaemmplattenPack;
}

describe("Datei: Roundtrip und Validierung", () => {
  const voll = () => projektAusModell(mitVorgabe({ modus: "winkel", grad: 30 }, [gully("g1", 3, 2, 0, 12.5)]));
  it("JSON-Roundtrip mit achsvorgabe und achseGrad", () => {
    for (const p of [voll(), projektAusModell(mitVorgabe({ modus: "kante", kanteId: "k1" }))]) {
      const s = serializeProjekt(p);
      const r = parseProjekt(s);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.projekt).toEqual(p);
      expect(serializeProjekt(r.projekt)).toBe(s);
    }
  });
  type Roh = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const pfade = (f: (d: Roh) => void) => {
    const doc = JSON.parse(JSON.stringify(voll())) as Roh;
    f(doc["varianten"][0]["dachflaechen"][0]);
    return validateProjekt(doc).map((x) => x.pfad);
  };
  const b = "/varianten/0/dachflaechen/0";
  it("ungültige Werte werden abgelehnt (NaN, Infinity, Form)", () => {
    expect(pfade(() => {})).toEqual([]);
    for (const w of [NaN, Infinity, -Infinity, "30", null]) {
      expect(pfade((d) => { d["achsvorgabe"]["grad"] = w; })).toEqual([`${b}/achsvorgabe/grad`]);
      expect(pfade((d) => { d["entwaesserung"][0]["achseGrad"] = w; })).toEqual([`${b}/entwaesserung/0/achseGrad`]);
    }
    expect(pfade((d) => { d["achsvorgabe"] = { modus: "schraeg" }; })).toEqual([`${b}/achsvorgabe/modus`]);
    expect(pfade((d) => { d["achsvorgabe"] = { modus: "kante" }; })).toEqual([`${b}/achsvorgabe/kanteId`]);
    expect(pfade((d) => { d["achsvorgabe"] = { modus: "auto", grad: 3 }; })).toEqual([`${b}/achsvorgabe/grad`]);
    // Unbekannte Kante ist kein Ladefehler (Fallback Auto mit Hinweis).
    expect(pfade((d) => { d["achsvorgabe"] = { modus: "kante", kanteId: "weg" }; })).toEqual([]);
  });
});

describe("Edit-Befehle", () => {
  const m0 = mitVorgabe(undefined, [gully("g1", 3, 2), { id: "n1", art: "notablauf", name: "N", typ: null, position: { x: 8, y: 8 }, z: 0 },
    { id: "l1", art: "les", name: "L", typ: null, von: { x: 10, y: 2 }, bis: { x: 14, y: 2 }, z: 0 }]);
  const d = (m: ProjectModel) => m.dachflaechen[0]!;

  it("setzeAchsvorgabe: setzen, Undo, auto entfernt das Feld, ungültig/unverändert → kein Schritt", () => {
    let v = ausfuehren(neuerVerlauf(m0), setzeAchsvorgabe("d1", { modus: "winkel", grad: 30 }));
    expect(d(v.aktuell).achsvorgabe).toEqual({ modus: "winkel", grad: 30 });
    expect(v.zurueck).toHaveLength(1);
    expect(ausfuehren(v, setzeAchsvorgabe("d1", { modus: "winkel", grad: 30 }))).toBe(v);
    expect(ausfuehren(v, setzeAchsvorgabe("d1", { modus: "winkel", grad: NaN }))).toBe(v);
    expect(ausfuehren(v, setzeAchsvorgabe("d1", { modus: "kante", kanteId: "weg" }))).toBe(v);
    v = ausfuehren(v, setzeAchsvorgabe("d1", { modus: "kante", kanteId: "k2" }));
    expect(d(v.aktuell).achsvorgabe).toEqual({ modus: "kante", kanteId: "k2" });
    v = ausfuehren(v, setzeAchsvorgabe("d1", { modus: "auto" }));
    expect(Object.hasOwn(d(v.aktuell), "achsvorgabe")).toBe(false);
    expect(v.aktuell).toEqual(m0);
    v = rueckgaengig(v);
    expect(d(v.aktuell).achsvorgabe).toEqual({ modus: "kante", kanteId: "k2" });
    expect(ausfuehren(neuerVerlauf(m0), setzeAchsvorgabe("d1", { modus: "auto" })).aktuell).toBe(m0);
  });

  it("setzeAblaufAchse: Gully/Notablauf, null entfernt, LES/NaN unverändert", () => {
    const v = ausfuehren(neuerVerlauf(m0), setzeAblaufAchse("d1", "g1", 20));
    expect(d(v.aktuell).entwaesserung[0]).toMatchObject({ achseGrad: 20 });
    expect(ausfuehren(v, setzeAblaufAchse("d1", "g1", 20))).toBe(v);
    expect(ausfuehren(v, setzeAblaufAchse("d1", "g1", Infinity))).toBe(v);
    expect(ausfuehren(v, setzeAblaufAchse("d1", "l1", 20))).toBe(v);
    expect(d(ausfuehren(v, setzeAblaufAchse("d1", "n1", 5)).aktuell).entwaesserung[1]).toMatchObject({ achseGrad: 5 });
    const z = ausfuehren(v, setzeAblaufAchse("d1", "g1", null));
    expect(z.aktuell).toEqual(m0);
    expect(rueckgaengig(z).aktuell).toBe(v.aktuell);
  });

  it("Varianten: unabhängig setzbar, Kopie schreibt kanteId um", () => {
    const m = setzeAchsvorgabe("d1", { modus: "kante", kanteId: "k2" }).anwenden(m0);
    const [kopie] = kopiereDachflaechen(m.dachflaechen, ["d1", "k1", "k2", "k3", "k4", "g1", "n1", "l1"]);
    const neuK2 = kopie!.kontur[1]!.id;
    expect(neuK2).not.toBe("k2");
    expect(kopie!.achsvorgabe).toEqual({ modus: "kante", kanteId: neuK2 });
    expect(achseVon(kopie!).fallback).toBe(false);

    const p = projektAusModell(m);
    const p2 = { ...p, varianten: [...p.varianten, { id: "v9", name: "B", dachflaechen: [kopie!] }] };
    const b = setzeAchsvorgabe(kopie!.id, { modus: "winkel", grad: 15 }).anwenden(modellFuerVariante(p2, "v9"));
    expect(b.dachflaechen[0]!.achsvorgabe).toEqual({ modus: "winkel", grad: 15 });
    expect(modellFuerVariante(p2).dachflaechen[0]!.achsvorgabe).toEqual({ modus: "kante", kanteId: "k2" });
  });
});
