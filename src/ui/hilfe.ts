/** Anleitung (Menü Hilfe → Anleitung, F1): Kapitelliste links, Inhalt mit Bildern rechts. Inhalt: hilfe-inhalt.ts. */
import { createProject, type ProjectModel } from "../core/index";
import { oeffneDialog } from "./dialog";
import { HILFE, type HilfeBlock } from "./hilfe-inhalt";

const BILDER = import.meta.glob("./hilfe-bilder/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
export const bildUrl = (name: string): string | undefined => BILDER[`./hilfe-bilder/${name}.png`];

const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e;
};

/** L-förmiges Dach mit zwei Gullys: das Projekt der Bildschirmfotos in dieser Anleitung. */
export function beispielModell(): ProjectModel {
  const pt = (id: string, x: number, y: number) => ({ id, x, y });
  const m = createProject("Beispiel L-Dach", new Date().toISOString());
  return { ...m, dachflaechen: [{
    id: "d1", name: "Dach", typ: "dach", aufbauten: [], zonen: [], vorgaben: {}, attika: [], tuerschwellen: [],
    kontur: [pt("a", 0, 0), pt("b", 10.6, 0), pt("c", 10.6, 15.3), pt("d", 4.15, 15.3), pt("e", 4.15, 7.1), pt("f", 0, 7.1)],
    entwaesserung: [
      { id: "g1", art: "gully", name: "A1", typ: null, position: { x: 0, y: 0 }, z: 0.1 },
      { id: "g2", art: "gully", name: "A2", typ: null, position: { x: 10.6, y: 15.3 }, z: 0 },
    ],
  }] } as ProjectModel;
}

function baueBlock(b: HilfeBlock, ladeBeispiel: () => void): HTMLElement {
  switch (b.t) {
    case "p": return mk("p", "hilfe-p", b.text);
    case "schritte": case "liste": {
      const l = mk(b.t === "schritte" ? "ol" : "ul", "hilfe-liste");
      for (const t of b.punkte) l.append(mk("li", "", t));
      return l;
    }
    case "tipp": { const d = mk("div", "hilfe-box tipp"); d.append(mk("strong", "", "Tipp "), document.createTextNode(b.text)); return d; }
    case "beispiel": return mk("div", "hilfe-box beispiel", b.text);
    case "bild": {
      const f = mk("figure", "hilfe-bild"), url = bildUrl(b.name);
      if (url) { const i = mk("img"); i.src = url; i.alt = b.unterschrift; i.loading = "lazy"; i.title = "Klicken zum Vergrößern"; i.addEventListener("click", () => f.classList.toggle("gross")); f.append(i); }
      f.append(mk("figcaption", "", b.unterschrift));
      return f;
    }
    case "beispielKnopf": {
      const k = mk("button", "btn primary", "Beispielprojekt laden"); k.type = "button"; k.dataset.k = "hilfe-beispiel";
      k.addEventListener("click", ladeBeispiel);
      return k;
    }
  }
}

export function zeigeHilfe(ladeBeispiel: () => void | Promise<void>, kapitel = HILFE[0]!.id): void {
  const wurzel = mk("div", "hilfe");
  const nav = mk("nav", "hilfe-nav"); nav.setAttribute("aria-label", "Kapitel");
  const inhalt = mk("article", "hilfe-inhalt"); inhalt.tabIndex = 0;
  let h: ReturnType<typeof oeffneDialog> | null = null;
  const zeige = (id: string) => {
    const k = HILFE.find((x) => x.id === id) ?? HILFE[0]!;
    inhalt.replaceChildren(mk("h3", "hilfe-titel", k.titel), ...k.bloecke.map((b) => baueBlock(b, () => { h?.schliesse("zu"); void ladeBeispiel(); })));
    inhalt.scrollTop = 0;
    for (const b of nav.querySelectorAll("button")) b.setAttribute("aria-current", String(b.dataset.kapitel === k.id));
  };
  HILFE.forEach((k, i) => {
    const b = mk("button", "hilfe-kapitel", `${i + 1}. ${k.titel}`); b.type = "button"; b.dataset.kapitel = k.id;
    b.addEventListener("click", () => zeige(k.id));
    nav.append(b);
  });
  wurzel.append(nav, inhalt);
  h = oeffneDialog({ titel: "Anleitung", inhalt: wurzel, knoepfe: [{ id: "zu", label: "Schließen", primaer: true }], abbruchId: "zu", breit: true });
  h.wurzel.classList.add("hilfe-dialog");
  zeige(kapitel);
}
