/* Text knacken: zerlegt eine Textaufgabe in die sechs Schritte aus dem HeLP-Plan
   (Lesen, Markieren, Ordnen, Rechenart wählen, Rechnen, Antwort und Probe). Jeder Schritt gibt sofort Rückmeldung. */
import { zerlegen, berechnen, gleich, mal as malnehmen, bruch, wert, runden, zufall } from '../kern/rechnen.js';
import { BEDEUTUNG, stelle, zahlVon } from '../kern/aufgabe.js';
import { formel, esc } from './ui.js';
export const SCHRITTE = ['Lesen', 'Markieren', 'Ordnen', 'Rechenart', 'Rechnung', 'Antwort'];
const ZEICHEN = { '+': '+', '-': '−', '·': '·', ':': ':' };

// Schneidet den Text an den Fundstellen auf: [{ text, art, i }]
export function markieren(text, stellen) {
  // Lange Textstellen zuerst; jede weitere bekommt die nächste freie Stelle („9 Stunden“ und später „9“)
  const f = [], frei = (ab, bis) => f.every(x => bis <= x.ab || ab >= x.ab + x.text.length);
  for (const s of [...stellen].sort((a, b) => b.text.length - a.text.length)) { let ab = stelle(text, s.text); while (ab >= 0 && !frei(ab, ab + s.text.length)) ab = stelle(text, s.text, ab + 1); if (ab >= 0) f.push({ ...s, ab }); }
  f.sort((a, b) => a.ab - b.ab); const aus = []; let p = 0;
  for (const s of f) { if (s.ab > p) aus.push({ text: text.slice(p, s.ab) }); aus.push({ ...s }); p = s.ab + s.text.length; }
  if (p < text.length) aus.push({ text: text.slice(p) }); return aus;
}
export function knacker(el, a, { fertig, saat = 1 }) {
  const t = a.textaufgabe, z = zufall(saat + 3); let nr = 0, meldung = '', gut = false;
  // Aussagen, bei denen gleiche Textstellen doppelt vorkommen, werden der Reihe nach markiert
  const zahlen = [...t.gegeben.map((text, i) => ({ text, art: 'g', i })), ...(t.unwichtig || []).map((text, i) => ({ text, art: 'u', i }))], gewaehlt = new Set(), gesucht = z.mischen(t.gesucht.length > 1 ? t.gesucht : [...t.gesucht, 'Das steht nicht im Text.']);
  const arten = [...new Set(t.uebersetzen.map(u => u.bedeutet))], op = arten.some(x => '+-·:'.includes(x)), gwp = arten.some(x => 'GWp'.includes(x)), wahl = [...(op ? ['+', '-', '·', ':'] : []), ...(gwp ? ['G', 'W', 'p'] : [])];
  const gewusst = t.uebersetzen.map(() => false), warum = t.uebersetzen.map(() => ''); let frageOk = false, term = [];
  const toks = a.rechnung ? zerlegen(a.rechnung) : [], extra = (t.unwichtig || []).concat(gwp ? t.gegeben : []).flatMap(x => { const m = x.match(/\d[\d.]*(?:,\d+)?(\s*%)?/); try { return m ? zerlegen(m[0]) : []; } catch { return []; } });
  const kacheln = z.mischen([...toks.filter(x => x.zahl), ...extra].reduce((l, x) => l.filter(y => y.text === x.text).length < Math.max(1, toks.filter(y => y.text === x.text).length) ? [...l, x] : l, []));
  const zeichen = [...'+-·:'].map(o => ({ op: o, text: ZEICHEN[o] })).concat(toks.some(x => x.op === '(') ? [{ op: '(', text: '(' }, { op: ')', text: ')' }] : []);
  const zeigen = l => l.map(x => x.op ? `<span class="op">${x.text}</span>` : formel(x.text)).join(' ');
  const textHtml = (mitZahlen, mitUeber) => markieren(a.text, [...(mitZahlen ? zahlen : []), ...(mitUeber != null ? [{ text: t.uebersetzen[mitUeber].textstelle, art: 'ue' }] : []), ...(nr === 2 && t.frage ? [{ text: t.frage, art: 'f' }] : [])])
    .map(s => !s.art ? formel(s.text) : s.art === 'f' ? `<mark class="frage">${formel(s.text)}</mark>` : s.art === 'ue' ? `<mark class="ue">${formel(s.text)}</mark>` : nr === 1 ? `<button type="button" class="wort" data-m="${s.art}${s.i}" aria-pressed="${gewaehlt.has(s.art + s.i)}">${formel(s.text)}</button>` : s.art === 'g' ? `<mark>${formel(s.text)}</mark>` : `<s>${formel(s.text)}</s>`).join('');
  const weiter = () => { nr++; if (nr === 4 && !a.rechnung) nr++; meldung = ''; gut = false; if (nr >= 5) { el.innerHTML = ''; fertig(term.length ? zeigen(term) : ''); } else malen(); };
  function malen() {
    const offen = gewusst.indexOf(false), kopf = `<ol class="stufen">${SCHRITTE.map((s, i) => `<li ${i === nr ? 'aria-current="step"' : ''} class="${i < nr ? 'war' : ''}"><i>${i + 1}</i>${s}</li>`).join('')}</ol>`;
    const inhalt = [
      () => `<h3>Lies den Text zweimal.</h3><p>Einmal für den Überblick, einmal ganz genau. Stell dir die Situation vor.</p><p class="lesetext">${textHtml(false)}</p><button class="knopf" data-weiter>Habe ich gelesen</button>`,
      () => `<h3>Welche Zahlen brauchst du?</h3><p>Tippe sie im Text an.${t.unwichtig?.length ? ' Vorsicht: Nicht jede Zahl ist wichtig.' : ''}</p><p class="lesetext">${textHtml(true)}</p><button class="knopf" data-pruef ${gewaehlt.size ? '' : 'disabled'}>Markierung prüfen</button>`,
      () => `<h3>Was ist gesucht?</h3><p class="lesetext">${textHtml(true)}</p><dl class="gg"><dt>Gegeben</dt><dd>${t.gegeben.map(g => `<b>${formel(g)}</b>`).join('')}</dd><dt>Gesucht</dt><dd>${frageOk ? `<b>${formel(t.gesucht[0])}</b>` : `<div class="optionen">${gesucht.map((g, i) => `<button type="button" data-g="${i}">${formel(g)}</button>`).join('')}</div>`}</dd></dl>${frageOk ? '<button class="knopf" data-weiter>Weiter</button>' : ''}`,
      () => `<h3>${gwp && !op ? 'Was ist G, W und p %?' : 'Was passiert in der Situation?'}</h3><p>${offen >= 0 ? 'Übersetze die markierte Stelle in Mathematik.' : 'Du hast alles übersetzt.'}</p><p class="lesetext">${textHtml(false, offen >= 0 ? offen : null)}</p>
        <ul class="ueber">${t.uebersetzen.map((u, i) => gewusst[i] ? `<li><q>${formel(u.textstelle)}</q><b>${ZEICHEN[u.bedeutet] || ''} ${BEDEUTUNG[u.bedeutet]}</b><span>${formel(warum[i])}</span></li>` : '').join('')}</ul>
        ${offen >= 0 ? `<div class="rechenarten" role="group" aria-label="Bedeutung">${wahl.map(w => `<button type="button" data-ue="${w}"><b>${ZEICHEN[w] || (w === 'p' ? 'p %' : w)}</b>${ZEICHEN[w] ? BEDEUTUNG[w] : BEDEUTUNG[w].replace(/ (G|W|p %)$/, '')}</button>`).join('')}</div>` : '<button class="knopf" data-weiter>Weiter</button>'}`,
      () => `<h3>Stelle die Rechnung auf.</h3><p class="lesetext">${textHtml(true)}</p><p class="merk">${t.uebersetzen.map(u => `<span><q>${formel(u.textstelle)}</q> heißt <b>${ZEICHEN[u.bedeutet] ? `${BEDEUTUNG[u.bedeutet]} (${ZEICHEN[u.bedeutet]})` : BEDEUTUNG[u.bedeutet]}</b></span>`).join('')}</p>${gwp ? '<p class="formeln"><b>W = G · p %</b><b>p % = W : G</b><b>G = W : p %</b></p>' : ''}
        <div class="term" aria-live="polite" aria-label="Deine Rechnung">${term.length ? zeigen(term) : '<span class="leise">Tippe Zahlen und Rechenzeichen an.</span>'}</div>
        <div class="kacheln">${kacheln.map((k, i) => `<button type="button" data-k="${i}" ${term.includes(k) ? 'disabled' : ''}>${formel(k.text)}</button>`).join('')}<i></i>${zeichen.map((k, i) => `<button type="button" class="op" data-z="${i}" aria-label="${BEDEUTUNG[k.op] || (k.op === '(' ? 'Klammer auf' : 'Klammer zu')}">${k.text}</button>`).join('')}<button type="button" class="zurueck" data-weg ${term.length ? '' : 'disabled'}>Zurück</button></div>
        ${gut ? '<button class="knopf" data-weiter>Jetzt ausrechnen</button>' : `<button class="knopf" data-term ${term.length ? '' : 'disabled'}>Rechnung prüfen</button>`}`,
    ][nr]();
    el.innerHTML = `<section class="knacker" aria-label="Text knacken">${kopf}<div class="schritt">${inhalt}<p class="rueck ${gut ? 'ja' : 'nein'}" role="status">${formel(meldung)}</p></div></section>`;
  }
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return; const d = b.dataset, alt = [...el.querySelectorAll('button')].indexOf(b);
    if ('weiter' in d) { weiter(); el.scrollIntoView?.({ block: 'nearest' }); return; }
    if (d.m) { gewaehlt.has(d.m) ? gewaehlt.delete(d.m) : gewaehlt.add(d.m); meldung = ''; }
    if ('pruef' in d) { const da = new Set(markieren(a.text, zahlen).map(x => x.art + x.i)), fehlt = t.gegeben.filter((_, i) => da.has('g' + i) && !gewaehlt.has('g' + i)).length, zuviel = (t.unwichtig || []).filter((_, i) => gewaehlt.has('u' + i)); if (!fehlt && !zuviel.length) return weiter(); gut = false; meldung = zuviel.length ? `Brauchst du „${zuviel[0]}“ für die Frage? Lies die Frage noch einmal.` : `Es ${fehlt === 1 ? 'fehlt noch eine wichtige Zahl' : `fehlen noch ${fehlt} wichtige Zahlen`}.`; }
    if (d.g) { frageOk = gesucht[d.g] === t.gesucht[0]; gut = frageOk; meldung = frageOk ? 'Genau das ist gesucht.' : 'Lies den markierten Fragesatz noch einmal. Danach wird nicht gefragt.'; }
    if (d.ue) { const i = gewusst.indexOf(false), u = t.uebersetzen[i]; gut = d.ue === u.bedeutet; if (gut) { gewusst[i] = true; warum[i] = u.warum; meldung = ''; } else meldung = 'GWp'.includes(u.bedeutet) ? 'Noch nicht. Das Ganze ist G, der Anteil als Zahl ist W, der Anteil mit Prozentzeichen ist p %.' : 'Noch nicht. Stell dir vor, was passiert: Wird es mehr oder weniger? Wird etwas mehrmals genommen oder aufgeteilt?'; }
    if (d.k) term.push(kacheln[d.k]); if (d.z) term.push({ ...zeichen[d.z] }); if ('weg' in d) term.pop(); if (d.k || d.z || 'weg' in d) { gut = false; meldung = ''; }
    if ('term' in d) try {
      let x = berechnen(term); if (a.einheit === '%') x = malnehmen(x, bruch(100)); const soll = zahlVon(a, a.loesung); gut = gleich(x, soll) || !!a.gerundet && gleich(runden(x, (String(a.loesung).split(',')[1] || '').length), soll);
      const mehr = wert(x) > wert(soll); meldung = gut ? 'Die Rechnung passt zum Text.' : `Diese Rechnung ergibt zu ${mehr ? 'viel' : 'wenig'}. Vergleiche sie mit deinen übersetzten Stellen${toks.some(x => x.op === '(') ? ' und achte auf die Klammern' : ''}.`;
    } catch (f) { gut = false; meldung = f.message; }
    malen(); const n = el.querySelectorAll('button'); (n[Math.min(alt, n.length - 1)] || n[0])?.focus?.({ preventScroll: true }); if (meldung) el.querySelector('.rueck').scrollIntoView?.({ block: 'nearest' });
  };
  malen();
}
