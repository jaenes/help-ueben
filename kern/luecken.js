/* Rechenweg mit Lücken (art „luecken“): Die Lernenden füllen einen Rechenweg Zeile für Zeile aus.
   schritte: [{ text, hilfe }]. Im Text steht [12] für eine Zahl zum Eintragen, [mal|plus] für eine Auswahl (die erste ist richtig)
   und [3]/[4] oder [9]/12 für einen Bruch mit Lücken. */
import { lesen, gleich, berechnen, zerlegen } from './rechnen.js';
const MUSTER = /(\[[^\]]+\]|\d{1,4})\/(\[[^\]]+\]|\d{1,4})|\[[^\]]+\]/g;
const teil = s => { if (!s.startsWith('[')) return { text: s }; const o = s.slice(1, -1).split('|').map(x => x.trim()); return { soll: o[0], optionen: o.length > 1 ? o : null }; };
// Zeile → [{ text } | { soll, optionen } | { oben, unten }]
export function zerteilen(zeile) {
  const aus = []; let p = 0;
  for (const m of zeile.matchAll(MUSTER)) { if (!m[0].includes('[')) continue; if (m.index > p) aus.push({ text: zeile.slice(p, m.index) }); aus.push(m[1] ? { oben: teil(m[1]), unten: teil(m[2]) } : teil(m[0])); p = m.index + m[0].length; }
  if (p < zeile.length) aus.push({ text: zeile.slice(p) }); return aus;
}
export const lueckenIn = zeile => zerteilen(zeile).flatMap(t => t.oben ? [t.oben, t.unten] : [t]).filter(t => t.soll != null);
export const gefuellt = zeile => zeile.replace(/\[([^\]|]+)[^\]]*\]/g, (_, x) => x.trim());
const passt = (l, x) => l.optionen ? x === l.soll : gleich(lesen(x), lesen(l.soll));
/* x: Antworten je Schritt, [['12'], ['9', '2'], null]. → ok, oder weiter: Nummer des nächsten Schritts, oder falsch: Lücken im Schritt */
export function pruefeLuecken(a, x) {
  for (const [i, s] of a.schritte.entries()) {
    const l = lueckenIn(s.text), w = x?.[i]; if (!w) return { ok: false, weiter: i };
    if (l.some((y, j) => !y.optionen && !lesen(w[j]))) return { ok: false, ungueltig: true, hinweis: 'Das kann ich nicht als Zahl lesen. Schreibe zum Beispiel 12 oder 2,5.' };
    const falsch = l.flatMap((y, j) => passt(y, w[j]) ? [] : [j]); let j = 0;
    if (falsch.length) return { ok: false, name: '', hinweis: s.hilfe || 'Das stimmt noch nicht. Rechne diesen Schritt noch einmal.', schritt: i, falsch, antwort: s.text.replace(/\[[^\]]+\]/g, () => w[j++]) };
  }
  return { ok: true };
}
// Rechnet jede ausgefüllte Zeile mit Gleichheitszeichen nach. → true, false oder null, wenn die Zeile keine Rechnung ist
export function stimmtZeile(zeile) {
  const t = gefuellt(zeile).split(/ und (?=[^=]*=)/).filter(x => x.includes('=')); if (!t.length) return null;
  // Wörter und Beschriftungen vor der Rechnung („1 % sind“, „1/5 von 10:“) und Einheiten dahinter zählen nicht mit
  const rein = (x, i) => (i ? x : x.replace(/^.*\p{L}[.:?]?\s+/u, '').replace(/^.*[^\s]:\s+/, '')).replace(/[\p{L}€°\s.]+$/u, '');
  try { return t.every(z => { const w = z.split('=').map((x, i) => berechnen(zerlegen(rein(x, i)))); return w.every(y => gleich(y, w[0])); }); } catch { return null; }
}
