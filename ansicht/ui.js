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
export const bildHtml = b => !b ? '' : b.balken != null ? balken(b.balken) : flaeche(b);
