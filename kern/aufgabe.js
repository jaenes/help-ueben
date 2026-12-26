/* Das Aufgabenformat der Plattform (help-ueben/1): Vorlagen, eigene Aufgaben und KI-Import benutzen dasselbe.
   art: zahl | bruch | auswahl | zuordnen | ordnen | strahl | bild | luecken */
import { schritte, lesen, gleich, berechnen, runden, zufall, wert, bruch, mal, bt } from './rechnen.js';
import { THEMEN, BAUSTEINE } from './themen.js';
import { GRUND } from './vorlagen-grund.js';
import { BRUCH } from './vorlagen-bruch.js';
import { PROZENT } from './vorlagen-prozent.js';
import { GRUND_PLAN } from './plan-grund.js';
import { BRUCH_PLAN } from './plan-bruch.js';
import { PROZENT_PLAN } from './plan-prozent.js';
import { GEFUEHRT } from './gefuehrt.js';
import { pruefeLuecken, gefuellt, lueckenIn, stimmtZeile } from './luecken.js';
// Die plan-Dateien ergänzen die Vorlagen um Übungen zu den Lernaufgaben und gehen bei gleichem Baustein vor
const BASIS = { ...GRUND, ...BRUCH, ...PROZENT, ...GRUND_PLAN, ...BRUCH_PLAN, ...PROZENT_PLAN };
// Die angeleiteten Vorlagen stehen immer hinten, damit gespeicherte Nummern gültig bleiben
export const VORLAGEN = Object.fromEntries([...new Set([...Object.keys(BASIS), ...Object.keys(GEFUEHRT)])].map(id => [id, Object.fromEntries(['A', 'B', 'C'].map(n => [n, [...(BASIS[id]?.[n] || []), ...(GEFUEHRT[id]?.[n] || [])]]).filter(([, l]) => l.length))]));
export const ARTEN = { zahl: 'Zahl eingeben', bruch: 'Bruch eingeben', auswahl: 'Auswahl', zuordnen: 'Zuordnen', ordnen: 'Der Größe nach ordnen', strahl: 'Zahlenstrahl', bild: 'Fläche färben', luecken: 'Rechenweg mit Lücken' };
export const BEDEUTUNG = { '+': 'plus', '-': 'minus', '·': 'mal', ':': 'geteilt', G: 'Grundwert G', W: 'Prozentwert W', p: 'Prozentsatz p %' };
const HUNDERT = bruch(100);

export function ausVorlage(baustein, niveau, nr, saat) {
  const v = VORLAGEN[baustein]?.[niveau]?.[nr]; if (!v) return null;
  const a = v(zufall(saat)); if (a.textaufgabe && (a.loesungsweg || []).length < 2) a.loesungsweg = schritte(a.rechnung, a.einheit) || a.loesungsweg;
  if (a.art === 'luecken') a.loesungsweg = a.schritte.map(s => gefuellt(s.text));
  return { ...a, baustein, niveau, quelle: `${nr}`, saat };
}
// Welche Niveaus gibt es in einem Baustein? eigene: veröffentlichte eigene Aufgaben
export const niveausVon = (id, eigene = []) => ['A', 'B', 'C'].filter(n => VORLAGEN[id]?.[n]?.length || eigene.some(a => a.baustein === id && a.niveau === n));

/* Stellt eine Übungsrunde zusammen. Eigene Aufgaben kommen gemischt mit Vorlagen dran, seltene zuerst.
   Auf Niveau A ist die erste Hälfte angeleitet (Rechenweg mit Lücken), die zweite rechnen die Lernenden allein. */
export function rundeZiehen(baustein, niveau, anzahl, eigene = [], zuletzt = [], saat = Math.floor(Math.random() * 2 ** 31)) {
  const z = zufall(saat), v = VORLAGEN[baustein]?.[niveau] || [], frisch = z.mischen(eigene.filter(a => a.baustein === baustein && a.niveau === niveau)).sort((a, b) => zuletzt.includes(a.id) - zuletzt.includes(b.id));
  const nEigen = v.length ? Math.min(frisch.length, Math.ceil(anzahl / 2)) : Math.min(frisch.length, anzahl), aus = frisch.slice(0, nEigen).map(a => ({ ...a })), texte = new Set(aus.map(a => a.text + (a.loesung || '')));
  const nr = z.mischen(v.map((_, i) => i)), art = v.map((_, i) => ausVorlage(baustein, niveau, i, 1).art), g = nr.filter(i => art[i] === 'luecken'), r = nr.filter(i => art[i] !== 'luecken'), reihe = i => g.length && r.length ? i % 2 ? r[(i >> 1) % r.length] : g[(i >> 1) % g.length] : nr[i % nr.length];
  for (let i = 0, versuch = 0; v.length && aus.length < anzahl && versuch < 200; versuch++) {
    const a = ausVorlage(baustein, niveau, reihe(i), z.von(1, 2 ** 31 - 1)), k = a.text + JSON.stringify([a.loesung, a.optionen, a.werte, a.paare, a.schritte]) + JSON.stringify(a.bild || '');
    if (texte.has(k) && versuch < 100) { i++; continue; } texte.add(k); aus.push(a); i++;
  }
  return z.mischen(aus).sort((a, b) => (b.art === 'luecken') - (a.art === 'luecken'));
}

const stripProzent = s => String(s ?? '').replace(/%\s*$/, '');
export const zahlVon = (a, s) => lesen(a.einheit === '%' ? stripProzent(s) : s);
export const richtigeOptionen = a => (Array.isArray(a.loesung) ? a.loesung : [a.loesung]).map(Number);
// → { ok, fast, ungueltig, name, hinweis }
export function pruefeAntwort(a, x) {
  const falsch = (hinweis, name = '') => ({ ok: false, hinweis, name });
  if (a.art === 'zahl' || a.art === 'bruch' || a.art === 'strahl') {
    const e = zahlVon(a, x), soll = zahlVon(a, a.loesung);
    if (!e) return { ok: false, ungueltig: true, hinweis: a.art === 'bruch' ? 'Trage oben den Zähler und unten den Nenner ein.' : 'Das kann ich nicht als Zahl lesen. Schreibe zum Beispiel 12,5 oder −3.' };
    if (gleich(e, soll) || a.gerundet && Math.abs(wert(e) - wert(soll)) < 0.5 * 10 ** -(String(a.loesung).split(',')[1] || '').length) {
      const m = String(x).match(/^\s*-?(\d+)\/(\d+)/), g = m && !gleichText(m, soll);
      if (a.art === 'bruch' && g) return a.gekuerzt ? { ok: false, fast: true, hinweis: 'Der Wert stimmt. Du kannst den Bruch aber noch weiter kürzen.' } : { ok: true, hinweis: `Du kannst noch kürzen: ${bt(soll)}` };
      return { ok: true };
    }
    const t = (a.typische_fehler || []).find(t => gleich(zahlVon(a, t.wert), e)); if (t) return falsch(t.hinweis, t.name);
    if (gleich(e, mal(soll, bruch(-1)))) return falsch('Der Betrag stimmt. Prüfe das Vorzeichen.', 'Vorzeichen');
    if (a.art === 'zahl' && soll.z && [10, 100, 1000].some(k => gleich(mal(e, bruch(k)), soll) || gleich(e, mal(soll, bruch(k))))) return falsch('Die Ziffern stimmen. Prüfe, wo das Komma stehen muss.', 'Komma falsch gesetzt');
    return falsch('Das stimmt noch nicht. Lies die Aufgabe noch einmal oder hol dir einen Tipp.');
  }
  if (a.art === 'auswahl') return richtigeOptionen(a).includes(Number(x)) ? { ok: true } : falsch(a.typische_fehler?.find(t => t.wert === a.optionen[x - 1])?.hinweis || 'Diese Antwort passt nicht. Schau noch einmal genau hin.', a.typische_fehler?.find(t => t.wert === a.optionen[x - 1])?.name);
  if (a.art === 'zuordnen') { const n = a.paare.filter((p, i) => p.rechts === x[i]).length; return n === a.paare.length ? { ok: true } : falsch(`${n} von ${a.paare.length} ${n === 1 ? 'ist' : 'sind'} richtig zugeordnet.`); }
  if (a.art === 'ordnen') return a.werte.every((w, i) => w === x[i]) ? { ok: true } : falsch([...a.werte].reverse().every((w, i) => w === x[i]) ? 'Die Reihenfolge ist genau umgekehrt. Beginne mit dem kleinsten Wert.' : 'Die Reihenfolge stimmt noch nicht.', [...a.werte].reverse().every((w, i) => w === x[i]) ? 'Reihenfolge umgekehrt' : '');
  if (a.art === 'luecken') return pruefeLuecken(a, x);
  if (a.art === 'bild') { const n = a.zeilen * a.spalten, soll = wert(lesen(a.loesung)) * n; return Math.abs(soll - x) < 1e-9 ? { ok: true } : Math.abs(n - soll - x) < 1e-9 ? falsch('Du hast genau den anderen Teil gefärbt.', 'Ungefärbten Teil angegeben') : falsch(`Du hast ${x} von ${n} Teilen gefärbt. Das ist zu ${x < soll ? 'wenig' : 'viel'}.`); }
  return falsch('');
}
const gleichText = (m, soll) => +m[1] === Math.abs(soll.z) && +m[2] === soll.n || soll.n === 1 && +m[2] === 1;
export function loesungText(a) {
  if (a.art === 'auswahl') return richtigeOptionen(a).map(i => a.optionen[i - 1]).join(' oder ');
  if (a.art === 'zuordnen') return a.paare.map(p => `${p.links}: ${p.rechts}`).join('\n');
  if (a.art === 'ordnen') return a.werte.join(' < ');
  if (a.art === 'luecken') return a.schritte.map(s => gefuellt(s.text)).join('\n');
  if (a.art === 'bild') return `${Math.round(wert(lesen(a.loesung)) * a.zeilen * a.spalten)} von ${a.zeilen * a.spalten} Teilen`;
  return `${a.loesung}${a.einheit ? (a.einheit === '°' ? '' : ' ') + a.einheit : ''}`;
}

// Findet eine Textstelle, ohne mitten in einer Zahl zu landen („4“ nicht in „4,50“ oder „14“)
export function stelle(text, such, ab = 0) {
  such = String(such ?? ''); if (!such) return -1;
  for (let i = text.indexOf(such, ab); i >= 0; i = text.indexOf(such, i + 1)) {
    const vor = text.slice(Math.max(0, i - 2), i), nach = text.slice(i + such.length, i + such.length + 2);
    if (/^\d/.test(such) && (/\d$/.test(vor) || /\d[.,/]$/.test(vor)) || /\d$/.test(such) && (/^\d/.test(nach) || /^[.,/]\d/.test(nach))) continue;
    return i;
  }
  return -1;
}

/* Prüft eine Aufgabe und bringt sie in Form. fehler verhindern den Import, hinweise nicht. */
export function pruefeAufgabe(roh) {
  const fehler = [], hinweise = [], s = v => typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '', liste = v => (Array.isArray(v) ? v : v ? [v] : []).map(s).filter(Boolean);
  const a = { baustein: s(roh?.baustein), niveau: s(roh?.niveau).toUpperCase(), art: s(roh?.art), text: s(roh?.text), tipps: liste(roh?.tipps), loesungsweg: liste(roh?.loesungsweg) };
  if (!BAUSTEINE[a.baustein]) fehler.push(`Unbekannte Übung „${a.baustein || 'leer'}“.`);
  if (!['A', 'B', 'C'].includes(a.niveau)) fehler.push('Das Niveau muss A, B oder C sein.');
  if (!ARTEN[a.art]) fehler.push(`Unbekannte Aufgabenart „${a.art || 'leer'}“.`);
  if (!a.text) fehler.push('Der Aufgabentext fehlt.');
  if (roh?.einheit) a.einheit = s(roh.einheit); if (roh?.gekuerzt) a.gekuerzt = true; if (roh?.gerundet) a.gerundet = true; if (roh?.fest) a.fest = true;
  const L = () => { a.loesung = s(roh.loesung); if (!zahlVon(a, a.loesung)) fehler.push(a.loesung ? `Die Lösung „${a.loesung}“ ist keine Zahl.` : 'Die Lösung fehlt.'); };
  if (a.art === 'zahl' || a.art === 'bruch') {
    L(); a.typische_fehler = (Array.isArray(roh.typische_fehler) ? roh.typische_fehler : []).map(t => ({ wert: s(t?.wert), name: s(t?.name), hinweis: s(t?.hinweis) })).filter(t => t.hinweis && zahlVon(a, t.wert) && !gleich(zahlVon(a, t.wert), zahlVon(a, a.loesung)));
    a.rechnung = s(roh.rechnung);
    if (a.rechnung && zahlVon(a, a.loesung)) try {
      let e = berechnen(a.rechnung); if (a.einheit === '%') e = mal(e, HUNDERT);
      const soll = zahlVon(a, a.loesung), st = (a.loesung.split(',')[1] || '').replace(/\D.*/, '').length;
      if (!gleich(e, soll)) { if (a.art === 'zahl' && gleich(runden(e, st), soll)) { a.gerundet = true; if (!/rund/i.test(a.text)) hinweise.push('Die Lösung ist gerundet. Schreibe die Rundung in den Aufgabentext.'); } else fehler.push(`Nachgerechnet stimmt es nicht: ${a.rechnung} ergibt ${a.art === 'bruch' ? bt(e) : String(+wert(e).toFixed(4)).replace('.', ',')}, angegeben ist ${a.loesung}.`); }
    } catch (e) { hinweise.push(`Die Rechnung lässt sich nicht nachrechnen: ${e.message}`); }
    else if (!a.rechnung) hinweise.push('Ohne Rechnung konnte ich die Lösung nicht nachrechnen. Bitte selbst prüfen.');
  } else if (a.art === 'auswahl') {
    a.optionen = liste(roh.optionen); const r = (Array.isArray(roh.loesung) ? roh.loesung : [roh.loesung]).map(Number); a.loesung = r.length === 1 ? r[0] : r;
    if (a.optionen.length < 2) fehler.push('Es braucht mindestens zwei Antworten zur Auswahl.');
    if (new Set(a.optionen).size < a.optionen.length) fehler.push('Zwei Antworten sind gleich.');
    if (!r.length || r.some(n => !Number.isInteger(n) || n < 1 || n > a.optionen.length)) fehler.push('„loesung“ muss die Nummer der richtigen Antwort sein, beginnend bei 1.');
    a.typische_fehler = (Array.isArray(roh.typische_fehler) ? roh.typische_fehler : []).map(t => ({ wert: s(t?.wert), name: s(t?.name), hinweis: s(t?.hinweis) })).filter(t => a.optionen.includes(t.wert));
  } else if (a.art === 'zuordnen') {
    a.paare = (Array.isArray(roh.paare) ? roh.paare : []).map(p => ({ links: s(p?.links), rechts: s(p?.rechts) })).filter(p => p.links && p.rechts); if (a.paare.length < 2) fehler.push('Zum Zuordnen braucht es mindestens zwei Paare.'); if (roh.ablenker) a.ablenker = liste(roh.ablenker);
  } else if (a.art === 'ordnen') {
    a.werte = liste(roh.werte); const z = a.werte.map(lesen); if (a.werte.length < 3) fehler.push('Zum Ordnen braucht es mindestens drei Werte.');
    if (z.some(x => !x)) fehler.push('Beim Ordnen müssen alle Werte Zahlen sein.'); else { if (new Set(z.map(wert)).size < z.length) fehler.push('Zwei Werte sind gleich groß.'); a.werte = a.werte.map((w, i) => [w, wert(z[i])]).sort((x, y) => x[1] - y[1]).map(x => x[0]); }
  } else if (a.art === 'strahl') {
    L(); a.von = Number(roh.von); a.bis = Number(roh.bis); a.schritt = Number(roh.schritt) || 1; a.typische_fehler = roh.typische_fehler || [];
    const n = (a.bis - a.von) / a.schritt, x = zahlVon(a, a.loesung); if (!(n >= 2 && n <= 40)) fehler.push('Der Zahlenstrahl braucht 2 bis 40 Schritte.'); else if (x && !(wert(x) >= a.von && wert(x) <= a.bis && Math.abs((wert(x) - a.von) / a.schritt - Math.round((wert(x) - a.von) / a.schritt)) < 1e-9)) fehler.push('Die Lösung liegt nicht auf einem Teilstrich.');
  } else if (a.art === 'bild') {
    L(); a.zeilen = Number(roh.zeilen); a.spalten = Number(roh.spalten); const n = a.zeilen * a.spalten; if (!(Number.isInteger(n) && n >= 2 && n <= 100)) fehler.push('Die Fläche braucht 2 bis 100 Teile.'); else { const x = lesen(a.loesung); if (x && (wert(x) <= 0 || wert(x) > 1 || Math.abs(wert(x) * n - Math.round(wert(x) * n)) > 1e-9)) fehler.push('Der Anteil lässt sich mit dieser Fläche nicht genau färben.'); }
  } else if (a.art === 'luecken') {
    a.schritte = (Array.isArray(roh.schritte) ? roh.schritte : []).map(x => ({ text: s(x?.text), hilfe: s(x?.hilfe) })).filter(x => x.text); a.loesungsweg = a.schritte.map(x => gefuellt(x.text));
    if (a.schritte.length < 2) fehler.push('Der Rechenweg braucht mindestens zwei Zeilen.');
    for (const { text: x } of a.schritte) { const l = lueckenIn(x);
      if (!l.length) fehler.push(`In „${x}“ fehlt eine Lücke in eckigen Klammern.`); if (l.some(y => !y.optionen && !lesen(y.soll))) fehler.push(`In „${x}“ muss in jeder Lücke eine Zahl oder eine Auswahl wie [mal|plus] stehen.`);
      if (l.some(y => y.optionen && new Set(y.optionen).size < y.optionen.length)) fehler.push(`In „${x}“ sind zwei Antworten gleich.`); if (stimmtZeile(x) === false) fehler.push(`Nachgerechnet stimmt diese Zeile nicht: ${gefuellt(x)}`); }
    if (a.schritte.some(x => !x.hilfe)) hinweise.push('Nicht jede Zeile hat eine Hilfe.');
  }
  const b = roh?.bild; if (b?.balken != null && b.balken >= 0 && b.balken <= 100) a.bild = { balken: +b.balken }; else if (b?.kreis >= 2 && b.kreis <= 24) a.bild = { kreis: +b.kreis, gefaerbt: +b.gefaerbt || 0 };
  else if (Array.isArray(b?.stapel) || Array.isArray(b?.torte)) { const v = (b.stapel || b.torte).map(Number); if (v.every(x => x > 0) && Math.abs(v.reduce((x, y) => x + y, 0) - 100) < .01 && v.length <= 8) a.bild = { [b.stapel ? 'stapel' : 'torte']: v, namen: liste(b.namen), ...(b.frage != null ? { frage: +b.frage } : {}) }; }
  else if (Array.isArray(b?.tabelle)) a.bild = { tabelle: b.tabelle.filter(Array.isArray).map(r => r.map(s)) };
  else if (b?.zeilen) a.bild = { zeilen: Math.min(10, +b.zeilen), spalten: Math.min(20, +b.spalten), gefaerbt: +b.gefaerbt };
  const k = roh?.textaufgabe;
  if (k && typeof k === 'object') {
    const da = (t, was) => { const ok = stelle(a.text, t) >= 0; if (!ok) hinweise.push(`${was} „${t}“ steht nicht wörtlich im Text und fehlt in der Texthilfe.`); return ok; };
    const t = { gegeben: liste(k.gegeben).filter(x => da(x, 'Gegeben')), unwichtig: liste(k.unwichtig).filter(x => da(x, 'Unwichtig')), frage: s(k.frage), gesucht: liste(k.gesucht), antwortsatz: s(k.antwortsatz), probe: s(k.probe) };
    if (t.frage && !da(t.frage, 'Die Frage')) t.frage = '';
    t.uebersetzen = (Array.isArray(k.uebersetzen) ? k.uebersetzen : []).map(u => ({ textstelle: s(u?.textstelle), bedeutet: s(u?.bedeutet).replace(/[−–]/g, '-').replace(/[*×x⋅]/, '·').replace(/[/÷]/, ':').replace(/^p.*/, 'p'), warum: s(u?.warum) })).filter(u => { if (!BEDEUTUNG[u.bedeutet]) { hinweise.push(`„${u.bedeutet}“ ist keine erlaubte Bedeutung.`); return false; } return da(u.textstelle, 'Textstelle'); });
    if (t.gegeben.length && t.uebersetzen.length) a.textaufgabe = t; else hinweise.push('Die Texthilfe ist unvollständig und wird weggelassen.');
  } else if (BAUSTEINE[a.baustein]?.text && !['auswahl', 'luecken'].includes(a.art)) hinweise.push('Für diese Textaufgabe gibt es keine Texthilfe in Schritten.');
  if (!a.tipps.length && a.art !== 'luecken') hinweise.push('Es gibt keinen Tipp.');
  if (!a.loesungsweg.length) hinweise.push('Der Lösungsweg fehlt.');
  return { aufgabe: a, fehler, hinweise };
}

/* Aufgaben aus der KN-App: plan/niveau/gruppe/frage/optionen/richtig/loesung */
const GRUPPEN = [
  [/^Grund/, { A: [[/menge/i, 'gr-mengen'], [/ordnen/i, 'gr-strahl'], [/begriff/i, 'gr-begriffe'], [/negativ/i, 'gr-negativ'], [/multipli/i, 'gr-mal'], [/divi/i, 'gr-div'], [/subtra/i, 'gr-sub'], [/addi/i, 'gr-add']],
    B: [[/punkt/i, 'gr-punktstrich'], [/negativ/i, 'gr-konto'], [/multipli/i, 'gr-maltext'], [/divi/i, 'gr-divtext'], [/subtra/i, 'gr-subtext'], [/addi/i, 'gr-addtext']], C: [[/kontostand/i, 'gr-konto']] }, 'gr-text'],
  [/^Bruch/, { A: [[/^kürz/i, 'br-kuerzen'], [/^erweit/i, 'br-erweitern'], [/gleichnamig|addi|sub/i, 'br-addsub'], [/multi|ganze zahl/i, 'br-mal'], [/divi/i, 'br-div']],
    B: [[/addi|subtra/i, 'br-addtext'], [/anteil von|vervielf/i, 'br-maltext'], [/verteilen/i, 'br-divtext'], [/kürzen/i, 'br-gleich']], C: [[/preis/i, 'br-maltext'], [/portion/i, 'br-divtext'], [/vergleich/i, 'br-ordnen'], [/rechenweg/i, 'br-rechenart']] }, 'br-text'],
  [/^Prozent/, { A: [[/dezimal|bruch in/i, 'pr-umwandeln'], [/rabatt|erhöh|verminder|vermehr/i, 'pr-rabatt'], [/antiprop/i, 'pr-anti'], [/dreisatz/i, 'pr-dreisatz'], [/^prozentwert/i, 'pr-wert'], [/^prozentsatz/i, 'pr-satz'], [/^grundwert/i, 'pr-grund']],
    B: [[/rabatt|erhöh|verminder|vermehr/i, 'pr-rabatt'], [/antiprop/i, 'pr-anti'], [/dreisatz/i, 'pr-dreisatz'], [/^(prozentwert|prozentsatz|grundwert)/i, 'pr-gwptext']], C: [[/rabatt|erhöh|verminder|vermehr/i, 'pr-rabatt']] }, 'pr-text']];
export const istKN = a => !!a && typeof a === 'object' && 'frage' in a && 'optionen' in a && 'plan' in a;
export function ausKN(k) {
  const g = GRUPPEN.find(([re]) => re.test(k.plan)); if (!g) return { text: k.frage, art: 'auswahl' };
  const weg = String(k.loesung || '').split('\n').map(x => x.trim()).filter(Boolean), tipp = weg.filter(x => !/=/.test(x) && !/^Häufiger Fehler/i.test(x)).slice(0, 1);
  return { id: k.id, baustein: (g[1][k.niveau] || []).find(([re]) => re.test(k.gruppe))?.[1] || g[2], niveau: k.niveau, art: 'auswahl', text: k.frage, optionen: k.optionen, loesung: k.richtig, tipps: tipp, loesungsweg: weg };
}
export const alleBausteine = () => THEMEN.flatMap(t => t.bausteine);
