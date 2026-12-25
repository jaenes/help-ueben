/* Auswertung. Reine Funktionen über Übungsrunden, ohne Oberfläche und ohne Speicher.
   Durchläufe im Könnensnachweis-Übungsmodus (Baustein „kn-…“) nennen Übung b und Niveau n je Aufgabe; sie zählen beim Lernstand mit, nicht bearbeitete (leer) nicht.
   Eine Runde trägt in Details je Aufgabe: q Quelle, s Startwert, ok gelöst, v Versuche, h Hilfe (0 keine, 1 Tipp, 2 Texthilfe, 3 Lösung), t Sekunden, f Fehlername, x falsche Antwort */
import { THEMEN, BAUSTEINE, bereich } from './themen.js';
export const TAG = 864e5, RUNDE = 8;
export const sicher = d => !!d.ok && d.v === 1 && !d.h;
export function versuche(runden) {
  return runden.flatMap(r => { let d = []; try { d = JSON.parse(r.Details || '[]'); } catch { } return (Array.isArray(d) ? d : []).map((x, i) => ({ ...x, baustein: x.b || r.Baustein, niveau: x.n || r.Niveau, zeit: new Date(r.Beginn).getTime() + i, von: r.von, ...(x.b ? { kn: true } : {}) })).filter(x => !x.leer); }).sort((a, b) => a.zeit - b.zeit);
}
const quote = v => v.length ? v.filter(sicher).length / v.length : null;
export const tagVon = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const montag = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };

// Stand je Baustein und Niveau: die letzten 8 Aufgaben zählen
export function stand(v, baustein, niveau) {
  const l = v.filter(x => x.baustein === baustein && x.niveau === niveau), q = quote(l.slice(-RUNDE)) ?? 0;
  return { n: l.length, quote: q, art: !l.length ? 'neu' : l.length >= RUNDE && q >= .75 ? 'sitzt' : 'dabei' };
}
/* Entwicklung: vergleicht je Baustein und Niveau die erste mit der zweiten Hälfte der Aufgaben.
   So wird Gleiches mit Gleichem verglichen; wer zu schwereren Aufgaben wechselt, steht nicht schlechter da.
   → { punkte: Veränderung in Prozentpunkten, n } oder null, solange es weniger als 16 vergleichbare Aufgaben sind (sonst wäre es Zufall) */
export function entwicklung(v, min = RUNDE, gesamt = 2 * RUNDE) {
  const g = Map.groupBy ? Map.groupBy(v, x => x.baustein + x.niveau) : v.reduce((m, x) => m.set(x.baustein + x.niveau, [...(m.get(x.baustein + x.niveau) || []), x]), new Map());
  let summe = 0, n = 0; for (const l of g.values()) if (l.length >= min) { const h = Math.floor(l.length / 2); summe += (quote(l.slice(-h)) - quote(l.slice(0, h))) * l.length; n += l.length; }
  return n >= gesamt ? { punkte: Math.round(summe / n * 100), n } : null;
}
export const kennzahlen = v => ({ n: v.length, sekunden: v.reduce((s, x) => s + (x.t || 0), 0), tage: new Set(v.map(x => tagVon(x.zeit))).size, quote: quote(v), hilfe: v.filter(x => x.h).length, zuletzt: v.length ? v[v.length - 1].zeit : null });
export function wochen(v, anzahl, jetzt = Date.now()) {
  const start = montag(jetzt); return Array.from({ length: anzahl }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() - 7 * (anzahl - 1 - i)); const e = new Date(d); e.setDate(e.getDate() + 7); const l = v.filter(x => x.zeit >= d && x.zeit < e); return { von: d.getTime(), n: l.length, quote: quote(l) }; });
}
export function fehler(v, max = 6) {
  const m = new Map(); for (const x of v) if (x.f) { const k = x.baustein + '|' + x.f, e = m.get(k) || { baustein: x.baustein, name: x.f, n: 0, wer: new Set(), beispiel: null }; e.n++; e.wer.add(x.von); e.beispiel = x; m.set(k, e); }
  return [...m.values()].sort((a, b) => b.wer.size - a.wer.size || b.n - a.n).slice(0, max);
}
// Wer braucht einen Blick? Gründe in Worten, damit die Lehrkraft sie prüfen kann
export function hinweis(alle, jetzt = Date.now()) {
  const k = kennzahlen(alle), e = entwicklung(alle);
  if (!k.n) return { art: 'still', text: 'noch nicht geübt' };
  if (jetzt - k.zuletzt > 14 * TAG) return { art: 'still', text: `seit ${Math.floor((jetzt - k.zuletzt) / TAG)} Tagen nicht geübt` };
  const l = alle.slice(-16); if (l.length >= RUNDE && quote(l) < .4) return { art: 'hilfe', text: `zuletzt ${Math.round(quote(l) * 100)} % auf Anhieb richtig` };
  if (e && e.punkte <= -15) return { art: 'hilfe', text: 'wird unsicherer' };
  return null;
}
/* Nächster Schritt: begonnenes Üben zu Ende bringen, dann der nächste offene Baustein im selben Thema */
export function empfehlung(v, niveausVon) {
  const letzter = v[v.length - 1], reihe = THEMEN.flatMap(t => t.bausteine.map(b => b.id)), start = letzter ? letzter.baustein : reihe[0];
  const offen = id => niveausVon(id).find(n => stand(v, id, n).art !== 'sitzt'), th = BAUSTEINE[start]?.thema.bausteine.map(b => b.id) || reihe, i = th.indexOf(start);
  for (const id of [start, ...th.slice(i + 1), ...th.slice(0, i), ...reihe]) { const n = offen(id); if (n) return { baustein: id, niveau: n, neu: !v.some(x => x.baustein === id && x.niveau === n) }; }
  return null;
}
// Wie weit ist ein Thema auf einem Niveau? Grundlage für „bereit für den Könnensnachweis“
export function bereitschaft(v, thema, niveau, niveausVon) { const b = thema.bausteine.filter(b => niveausVon(b.id).includes(niveau)); return { sitzt: b.filter(x => stand(v, x.id, niveau).art === 'sitzt').length, von: b.length }; }
// a.Baustein ist ein Baustein oder eine ganze Lernaufgabe
export function auftragStand(v, a) { const ids = bereich(a.Baustein)?.ids || [], l = v.filter(x => ids.includes(x.baustein) && x.niveau === a.Niveau && x.zeit >= new Date(a.Von || 0).getTime()); return { n: l.length, fertig: l.length >= a.Anzahl, quote: quote(l) }; }
