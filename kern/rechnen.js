/* Exaktes Rechnen mit Brüchen. Damit prüft die Plattform Antworten und rechnet importierte Aufgaben nach.
   Eine Zahl ist { z, n }: Zähler und Nenner, gekürzt, Nenner positiv. */
export const ggt = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const kgv = (a, b) => Math.abs(a * b) / ggt(a, b);
export function bruch(z, n = 1) {
  if (!Number.isSafeInteger(z) || !Number.isSafeInteger(n)) throw new Error('Die Zahl ist zu groß.');
  if (n === 0) throw new Error('Durch null kann man nicht teilen.');
  const g = ggt(z, n) * (n < 0 ? -1 : 1); return { z: z / g || 0, n: n / g };
}
export const plus = (a, b) => bruch(a.z * b.n + b.z * a.n, a.n * b.n);
export const minus = (a, b) => bruch(a.z * b.n - b.z * a.n, a.n * b.n);
export const mal = (a, b) => bruch(a.z * b.z, a.n * b.n);
export const durch = (a, b) => bruch(a.z * b.n, a.n * b.z);
export const gleich = (a, b) => !!a && !!b && a.z === b.z && a.n === b.n;
export const wert = a => a.z / a.n;
export const kleiner = (a, b) => a.z * b.n < b.z * a.n;
export function runden(a, stellen) { const f = 10 ** stellen, x = Math.abs(a.z) * f, r = Math.floor((2 * x + a.n) / (2 * a.n)); return bruch(Math.sign(a.z) * r, f); }

// Deutsche Schreibweise: 1.250,50 · −7 · 3/4 · 2 1/2 · 15 %
export function lesen(s) {
  let t = String(s ?? '').trim().replace(/[−–]/g, '-').replace(/\s*(€|°C|°|km|kg|cm|ml|g|m|l|h|t)$/i, '').replace(/^\+/, '').trim();
  let prozent = false; if (/%$/.test(t)) { prozent = true; t = t.slice(0, -1).trim(); }
  let m, x;
  if ((m = t.match(/^(-?)\s*(\d+)\s*\/\s*(\d+)$/)) && +m[3]) x = bruch(+m[2] * (m[1] ? -1 : 1), +m[3]);
  else if ((m = t.match(/^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/)) && +m[4]) x = bruch((+m[2] * +m[4] + +m[3]) * (m[1] ? -1 : 1), +m[4]);
  else {
    t = t.replace(/\s/g, '');
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
    m = t.match(/^(-?)(\d+)(?:[.,](\d+))?$/); if (!m || (m[2] + (m[3] || '')).length > 14) return null;
    x = bruch(+(m[2] + (m[3] || '')) * (m[1] ? -1 : 1), 10 ** (m[3] || '').length);
  }
  return prozent ? mal(x, bruch(1, 100)) : x;
}

/* Zerlegt einen Rechenausdruck. „3/4“ ohne Leerzeichen ist ein Bruch und damit eine einzige Zahl. */
export function zerlegen(s) {
  const t = String(s ?? '').replace(/[−–]/g, '-').replace(/[×*⋅]/g, '·').replace(/÷/g, ':'), aus = [];
  const re = /\s*(?:(\d+\/\d+)|(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)(\s*%)?|([-+·:/()]))/y;
  let i = 0; const ende = t.trimEnd().length;
  while (i < ende) {
    re.lastIndex = i; const m = re.exec(t); if (!m) throw new Error(`„${t.slice(i, i + 8).trim()}“ kann ich nicht lesen.`); i = re.lastIndex;
    if (m[1]) aus.push({ zahl: lesen(m[1]), text: m[1] }); else if (m[2]) aus.push({ zahl: lesen(m[2] + (m[3] ? '%' : '')), text: m[2] + (m[3] ? ' %' : '') });
    else aus.push({ op: m[4] === '/' ? ':' : m[4], text: m[4] === '/' ? ':' : m[4] === '-' ? '−' : m[4] });
  }
  return aus;
}
export function berechnen(s) {
  const t = Array.isArray(s) ? s : zerlegen(s); let i = 0; const op = () => t[i]?.op;
  if (!t.length) throw new Error('Hier fehlt noch die Rechnung.');
  const summe = () => { let x = produkt(); while (op() === '+' || op() === '-') x = t[i++].op === '+' ? plus(x, produkt()) : minus(x, produkt()); return x; };
  const produkt = () => { let x = teil(); while (op() === '·' || op() === ':') x = t[i++].op === '·' ? mal(x, teil()) : durch(x, teil()); return x; };
  const teil = () => {
    if (op() === '-') { i++; return minus(bruch(0), teil()); }
    if (op() === '(') { i++; const x = summe(); if (op() !== ')') throw new Error('Eine Klammer ist nicht geschlossen.'); i++; return x; }
    const z = t[i]?.zahl; if (!z) throw new Error(t[i] ? 'Zwischen zwei Rechenzeichen fehlt eine Zahl.' : 'Am Ende fehlt noch eine Zahl.'); i++; return z;
  };
  const x = summe(); if (i < t.length) throw new Error(t[i].zahl ? 'Zwischen zwei Zahlen fehlt ein Rechenzeichen.' : 'Die Klammern passen nicht zusammen.'); return x;
}

// Ausgabe: 1250.5 → „1.250,5“
export function de(x, stellen) {
  if (x && typeof x === 'object') x = wert(x);
  return new Intl.NumberFormat('de-DE', { minimumFractionDigits: stellen ?? 0, maximumFractionDigits: stellen ?? 6 }).format(Math.abs(x) < 1e-12 ? 0 : x).replace(/^-/, '−');
}
export const eur = x => de(x, 2);
export const bt = a => a.n === 1 ? de(a.z) : `${a.z}/${a.n}`;   // Bruch als Text

// Zufall mit Startwert: Aus Vorlage und Startwert entsteht immer wieder dieselbe Aufgabe
export function zufall(saat) {
  let a = saat >>> 0;
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const z = { r, von: (a, b) => a + Math.floor(r() * (b - a + 1)), aus: l => l[Math.floor(r() * l.length)],
    mischen: l => { const v = [...l]; for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; },
    solange: (f, gut) => { for (let i = 0; i < 500; i++) { const x = f(); if (gut(x)) return x; } throw new Error('Vorlage findet keine passenden Zahlen.'); } };
  return z;
}

/* Rechenweg mit Zwischenschritten: erst Klammern, dann · und :, dann + und −.
   Gibt null zurück, wenn ein Zwischenwert keine endliche Dezimalzahl mit höchstens vier Stellen ist. */
export function schritte(s, einheit = '') {
  if (!s || einheit === '%') return null;
  // Ein Minus am Anfang gehört zur Zahl
  let alle = zerlegen(s); if (alle[0].op === '-' && alle[1]?.zahl) alle = [{ zahl: bruch(-alle[1].zahl.z, alle[1].zahl.n), text: '−' + alle[1].text }, ...alle.slice(2)];
  if (alle.some((t, i) => t.op === '-' && (!i || alle[i - 1].op && alle[i - 1].op !== ')'))) return null;
  const glatt = x => 1e4 % x.n === 0, e = einheit ? ' ' + einheit : '', zeig = l => l.map(t => t.zahl ? t.text : t.op === '-' ? '−' : t.op).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
  // Ein Bruch und eine Zahl: durch den Nenner teilen, mit dem Zähler malnehmen; beim Teilen mit dem Kehrwert
  if (alle.length === 3 && alle.some(t => /\//.test(t.text))) {
    const [a, o, b] = alle, br = /\//.test(a.text) ? a : b, z = br === a ? b : a; if (/\//.test(z.text)) return null; const [zae, nen] = br.text.split('/').map(Number), y = durch(z.zahl, bruch(nen)), ergW = berechnen(alle), geld = x => einheit === '€' ? de(wert(x), 2) : de(wert(x)), erg = bt(ergW);
    if (o.op === '·' && (y.n === 1 || einheit === '€' && glatt(y))) return [`${z.text} : ${nen} = ${geld(y)}`, ...(zae > 1 ? [`${geld(y)} · ${zae} = ${geld(ergW)}`] : [])].map((x, i, l) => i === l.length - 1 ? x + e : x);
    if (o.op === ':' && br === b) return ['Teilen heißt: mit dem Kehrwert malnehmen.', `${a.text} : ${br.text} = ${a.text} · ${nen}/${zae}`, `${a.text} · ${nen}/${zae} = ${erg}${e}`]; return null;
  }
  if (alle.some(t => /[\/%]/.test(t.text)) || alle.filter(t => t.op && !'()'.includes(t.op)).length < 2) return null;
  let l = alle; const aus = [zeig(l)];
  for (let n = 0; l.length > 1 && n < 9; n++) {
    const auf = l.findIndex((t, i) => t.op === '(' && l.slice(i + 1).findIndex(x => x.op === ')') < (l.slice(i + 1).findIndex(x => x.op === '(') + 1 || 99)), zu = auf < 0 ? -1 : l.findIndex((t, i) => i > auf && t.op === ')');
    const falten = (teil, ops) => { const r = [teil[0]]; for (let i = 1; i < teil.length; i += 2) { const o = teil[i], b = teil[i + 1]; if (ops.includes(o.op)) { const x = berechnen([r.pop(), o, b]); if (!glatt(x)) return null; r.push({ zahl: x, text: de(wert(x)) }); } else r.push(o, b); } return r; };
    if (auf >= 0) { const t = falten([...l.slice(auf + 1, zu)], '·:'), u = t && falten(t, '+-'); if (!u) return null; l = [...l.slice(0, auf), ...u, ...l.slice(zu + 1)]; }
    else { const t = falten(l, l.some(x => '·:'.includes(x.op)) ? '·:' : '+-'); if (!t) return null; l = t; }
    aus.push('= ' + (l.length === 1 ? (einheit === '€' ? de(wert(l[0].zahl), 2) : l[0].text) + e : zeig(l)));
  }
  return l.length === 1 ? aus : null;
}
