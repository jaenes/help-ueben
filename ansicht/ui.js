export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const tex = s => globalThis.katex ? katex.renderToString(s, { throwOnError: false, strict: false }) : esc(s);
// Text mit Brüchen: \( … \) wird als Formel gesetzt, „3/4“ als Bruch
export const formel = t => String(t ?? '').split(/(\\\([\s\S]*?\\\))/).map(s => s.startsWith('\\(') && s.endsWith('\\)') ? tex(s.slice(2, -2))
  : s.split(/(?<![\d,.\/])(\d{1,4}\/\d{1,4})(?![\d\/])/).map((x, i) => i % 2 ? `<span class="br">${tex(`\\frac{${x.replace('/', '}{')}}`)}</span>` : esc(x).replace(/\n/g, '<br>')).join('')).join('');
export const initialen = n => String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => [...w][0].toUpperCase()).join('');
const hell = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
// Themenfarbe: --ton Fläche, --auf Schrift darauf, --plan lesbar auf Weiß, --hauch heller Grund
export function themaStil(hex) {
  let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); const h = v => '#' + v.map(x => Math.round(x).toString(16).padStart(2, '0')).join(''), a = hell(hex) > .5 ? .3 : .12, hauch = h(c.map(v => 255 - (255 - v) * a)), auf = hell(hex) > .24 ? '#1f1d26' : '#ffffff';
  let p = c; while (1.05 / (hell(h(p)) + .05) < 5) p = p.map(v => v * .94); return `--ton:${hex};--auf:${auf};--plan:${h(p)};--hauch:${hauch}`;
}
export const person = n => `<span class="person" aria-hidden="true" data-i="${esc(initialen(n))}"></span>`;
const MOTIV = { br: '<path d="M50 50V8A42 42 0 1 1 13.6 71Z" opacity=".3"/><path d="M44 46V4A42 42 0 0 0 7.6 67Z"/>', pr: Array.from({ length: 25 }, (_, i) => `<rect x="${6 + i % 5 * 18}" y="${6 + Math.floor(i / 5) * 18}" width="14" height="14" rx="3" ${i < 8 ? '' : 'opacity=".3"'}/>`).join(''), gr: '<path d="M22 6h10v16h16v10H32v16H22V32H6V22h16zM58 22h36v10H58z"/><circle cx="27" cy="77" r="7"/><circle cx="76" cy="66" r="6.5"/><circle cx="76" cy="88" r="6.5"/>' };
export const motiv = id => `<svg class="motiv" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${MOTIV[id] || '<path d="M50 4C86 28 88 70 50 96C12 70 14 28 50 4Z"/>'}</svg>`;
export const datum = t => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
export const dauer = s => s < 90 * 60 ? `${Math.round(s / 60)} min` : `${(s / 3600).toLocaleString('de-DE', { maximumFractionDigits: 1 })} h`;
export const pz = q => q == null ? '–' : `${Math.round(q * 100)} %`;
export const mal = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
export function flaeche({ zeilen, spalten, gefaerbt = 0 }, tippbar) {
  const n = zeilen * spalten; return `<div class="flaeche ${n > 40 ? 'fein' : ''}" style="--sp:${spalten}" ${tippbar ? 'role="group" aria-label="Fläche zum Färben"' : `role="img" aria-label="Fläche mit ${n} gleichen Teilen, ${gefaerbt} davon gefärbt"`}>${Array.from({ length: n }, (_, i) => tippbar ? `<button type="button" data-feld="${i}" aria-pressed="false" aria-label="Teil ${i + 1}"></button>` : `<i class="${i < gefaerbt ? 'an' : ''}"></i>`).join('')}</div>`;
}
export const balken = p => `<div class="prozentbalken" role="img" aria-label="Prozentbalken mit Skala von 0 bis 100"><div><i style="width:${p}%"></i></div><ol>${[0, 20, 40, 60, 80, 100].map(x => `<li style="left:${x}%">${x}</li>`).join('')}</ol></div>`;
// Farben der Diagrammabschnitte in fester Reihenfolge; Name und Wert stehen immer daneben, nie nur die Farbe
const FARBEN = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const punkt = (w, r = 46) => `${(50 + r * Math.sin(w * Math.PI / 50)).toFixed(2)} ${(50 - r * Math.cos(w * Math.PI / 50)).toFixed(2)}`;
const sektor = (a, b, mehr) => `<path d="M50 50L${punkt(a)}A46 46 0 ${b - a > 50 ? 1 : 0} 1 ${punkt(b)}Z" ${mehr}/>`;
const legende = namen => namen?.length ? `<ul class="farben">${namen.map((n, i) => `<li><i style="background:${FARBEN[i]}"></i>${esc(n)}</li>`).join('')}</ul>` : '';
export const kreis = (n, g) => `<svg class="kreisbild" viewBox="0 0 100 100" role="img" aria-label="Kreis mit ${n} gleichen Teilen, ${g} davon gefärbt">${Array.from({ length: n }, (_, i) => sektor(i * 100 / n, (i + 1) * 100 / n, `class="${i < g ? 'an' : ''}"`)).join('')}</svg>`;
export function torte({ torte: v, namen = [], frage }) {
  let s = 0; const wert = i => i === frage ? '?' : `${String(v[i]).replace('.', ',')} %`;
  return `<div class="diagramm"><svg class="kreisbild" viewBox="0 0 100 100" role="img" aria-label="Kreisdiagramm: ${esc(v.map((_, i) => `${namen[i] || 'Abschnitt ' + (i + 1)} ${i === frage ? 'gesucht' : wert(i)}`).join(', '))}">${v.map((p, i) => { const a = s; s += p; return sektor(a, s, `style="fill:${FARBEN[i]}"`) + `<text x="${punkt(a + p / 2, 60).split(' ')[0]}" y="${+punkt(a + p / 2, 60).split(' ')[1] + 2.5}" text-anchor="middle">${wert(i)}</text>`; }).join('')}</svg>${legende(namen)}</div>`;
}
export function stapel({ stapel: v, namen = [] }) {
  let s = 0; const teile = v.map((p, i) => { const a = s; s += p; return { a, p, i }; });
  return `<div class="diagramm breitbild"><div class="prozentbalken stapel" role="img" aria-label="Stapelbalken: ${esc(teile.map(t => `${namen[t.i] || 'Abschnitt ' + (t.i + 1)} von ${t.a} bis ${t.a + t.p}`).join(', '))}"><div>${teile.map(t => `<i style="width:${t.p}%;background:${FARBEN[t.i]}"></i>`).join('')}</div><ol>${Array.from({ length: 11 }, (_, i) => `<li style="left:${i * 10}%">${i * 10}</li>`).join('')}</ol></div>${legende(namen)}</div>`;
}
export const tabelle = z => `<div class="tab"><table class="wertetabelle"><tbody>${z.map(r => `<tr>${r.map((x, i) => i ? `<td ${x === '?' ? 'class="gesucht"' : ''}>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const bildHtml = b => !b ? '' : b.balken != null ? balken(b.balken) : b.kreis ? kreis(b.kreis, b.gefaerbt) : b.torte ? torte(b) : b.stapel ? stapel(b) : b.tabelle ? tabelle(b.tabelle) : flaeche(b);
