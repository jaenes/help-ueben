/* Eingabefelder je Aufgabenart. wert() liefert die Antwort in der Form, die pruefeAntwort erwartet, oder null, wenn noch etwas fehlt. */
import { de, zufall } from '../kern/rechnen.js';
import { formel, esc, flaeche } from './ui.js';
// vorher: schon gegebene Antwort in derselben Form, um sie wieder anzuzeigen
export function eingabe(el, a, { geaendert = () => {}, saat = 1, vorher = null } = {}) {
  const z = zufall(saat + 11), $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)]; let wert = () => null, sperren = () => {};
  const vorzeichen = '<button type="button" class="vz" data-vz aria-label="Vorzeichen wechseln">±</button>';
  const vzAn = feld => { $('[data-vz]').onclick = () => { feld.value = /^\s*[-−]/.test(feld.value) ? feld.value.replace(/^\s*[-−]\s*/, '') : '−' + feld.value.trim(); feld.focus(); geaendert(); }; };
  if (a.art === 'zahl') {
    el.innerHTML = `<div class="zahlfeld">${vorzeichen}<input id="antwort" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort${a.einheit ? ' in ' + esc(a.einheit) : ''}">${a.einheit ? `<span>${esc(a.einheit)}</span>` : ''}</div>`;
    const f = $('input'); f.value = vorher ?? ''; f.oninput = geaendert; vzAn(f); wert = () => f.value.trim() || null;
  } else if (a.art === 'bruch') {
    el.innerHTML = `<div class="bruchfeld">${vorzeichen}<div><input data-z inputmode="numeric" autocomplete="off" aria-label="Zähler"><hr><input data-n inputmode="numeric" autocomplete="off" aria-label="Nenner"></div>${a.einheit ? `<span>${esc(a.einheit)}</span>` : ''}</div><p class="leise klein">Ist das Ergebnis eine ganze Zahl, lass den Nenner frei.</p>`;
    const o = $('[data-z]'), u = $('[data-n]'); [o.value, u.value] = [...String(vorher ?? '').split('/'), '']; o.oninput = u.oninput = geaendert; vzAn(o); o.onkeydown = e => { if (e.key === '/' || e.key === 'ArrowDown') { e.preventDefault(); u.focus(); } }; u.onkeydown = e => { if (e.key === 'ArrowUp') { e.preventDefault(); o.focus(); } };
    wert = () => !o.value.trim() ? null : u.value.trim() ? `${o.value.trim()}/${u.value.trim()}` : o.value.trim();
  } else if (a.art === 'auswahl') {
    const r = a.optionen.map((_, i) => i + 1), reihe = a.fest ? r : z.mischen(r);
    el.innerHTML = `<div class="optionen" role="radiogroup" aria-label="Antworten">${reihe.map(i => `<button type="button" role="radio" aria-checked="false" data-o="${i}">${formel(a.optionen[i - 1])}</button>`).join('')}</div>`;
    let x = vorher; $$('[data-o]').forEach(b => b.setAttribute('aria-checked', +b.dataset.o === x)); $$('[data-o]').forEach(b => b.onclick = () => { x = +b.dataset.o; $$('[data-o]').forEach(k => k.setAttribute('aria-checked', k === b)); geaendert(); }); wert = () => x;
  } else if (a.art === 'zuordnen') {
    const rechts = z.mischen([...new Set([...a.paare.map(p => p.rechts), ...(a.ablenker || [])])]), x = vorher ? [...vorher] : a.paare.map(() => null);
    el.innerHTML = `<div class="zuordnen">${a.paare.map((p, i) => `<div role="radiogroup" aria-label="${esc(p.links)}"><b>${formel(p.links)}</b><span>${rechts.map((t, j) => `<button type="button" role="radio" aria-checked="${x[i] === t}" data-p="${i}" data-j="${j}">${formel(t)}</button>`).join('')}</span></div>`).join('')}</div>`;
    $$('[data-p]').forEach(b => b.onclick = () => { x[b.dataset.p] = rechts[b.dataset.j]; $$(`[data-p="${b.dataset.p}"]`).forEach(k => k.setAttribute('aria-checked', k === b)); geaendert(); }); wert = () => x.includes(null) ? null : x;
  } else if (a.art === 'ordnen') {
    let rest = z.mischen(a.werte), x = [...(vorher || [])]; if (rest.every((w, i) => w === a.werte[i])) rest.reverse();
    const start = [...rest], malen = () => {
      el.innerHTML = `<p class="leise klein">Tippe die Werte der Reihe nach an. Ein Tipp auf einen Platz holt den Wert zurück.</p><div class="plaetze">${a.werte.map((_, i) => `${i ? '<span aria-hidden="true">&lt;</span>' : ''}<button type="button" data-weg="${i}" ${x[i] ? '' : 'disabled'} aria-label="Platz ${i + 1}${x[i] ? ': ' + esc(x[i]) : ', leer'}">${x[i] ? formel(x[i]) : ''}</button>`).join('')}</div><div class="kacheln">${start.map((w, i) => `<button type="button" data-w="${i}" ${x.includes(w) ? 'disabled' : ''}>${formel(w)}</button>`).join('')}</div>`;
      $$('[data-w]').forEach(b => b.onclick = () => { x.push(start[b.dataset.w]); malen(); geaendert(); }); $$('[data-weg]').forEach(b => b.onclick = () => { x.splice(+b.dataset.weg, 1); malen(); geaendert(); });
    }; malen(); wert = () => x.length === a.werte.length ? x : null;
  } else if (a.art === 'strahl') {
    const n = Math.round((a.bis - a.von) / a.schritt); let x = null;
    el.innerHTML = `<div class="zahlenstrahl" role="radiogroup" aria-label="Zahlenstrahl von ${de(a.von)} bis ${de(a.bis)}">${Array.from({ length: n + 1 }, (_, i) => { const w = a.von + i * a.schritt, zeigen = w === 0 || Math.abs(w) === 1 || i === 0 || i === n; return `<button type="button" role="radio" aria-checked="false" data-s="${w}" aria-label="${zeigen ? de(w) : `Strich ${i + 1}`}"><i></i><small>${zeigen ? de(w) : ''}</small></button>`; }).join('')}</div>`;
    $$('[data-s]').forEach(b => { if (vorher != null && de(+b.dataset.s) === vorher) { x = b.dataset.s; b.setAttribute('aria-checked', true); } }); $$('[data-s]').forEach(b => b.onclick = () => { x = b.dataset.s; $$('[data-s]').forEach(k => k.setAttribute('aria-checked', k === b)); geaendert(); }); wert = () => x == null ? null : de(+x);
  } else if (a.art === 'bild') {
    el.innerHTML = flaeche(a, true) + '<p class="leise klein" data-zaehler aria-live="polite">0 Teile gefärbt</p>'; const n = a.zeilen * a.spalten, f = $$('[data-feld]'), an = i => f[i].getAttribute('aria-pressed') === 'true', zahl = () => f.filter((_, i) => an(i)).length;
    const setze = (i, w) => f[i].setAttribute('aria-pressed', w); let ziehen = null;
    const neu = () => { $('[data-zaehler]').textContent = `${zahl()} von ${n} Teilen gefärbt`; geaendert(); };
    for (let i = 0; i < (vorher || 0); i++) setze(i, true); if (vorher) $('[data-zaehler]').textContent = `${vorher} von ${n} Teilen gefärbt`;
    // Große Raster: Ziehen färbt mehrere Kästchen auf einmal
    const g = $('.flaeche'); g.onpointerdown = e => { const b = e.target.closest('[data-feld]'); if (!b || b.disabled) return; ziehen = !an(+b.dataset.feld); setze(+b.dataset.feld, ziehen); g.setPointerCapture?.(e.pointerId); neu(); };
    g.onpointermove = e => { if (ziehen == null) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-feld]'); if (b && g.contains(b)) { setze(+b.dataset.feld, ziehen); neu(); } }; g.onpointerup = g.onpointercancel = () => { ziehen = null; };
    g.onkeydown = e => { const b = e.target.closest('[data-feld]'); if (b && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); setze(+b.dataset.feld, !an(+b.dataset.feld)); neu(); } };
    wert = () => zahl() || null;
  }
  sperren = w => $$('input,button').forEach(b => { b.disabled = w; });
  return { wert, sperren, fokus: () => $('input')?.focus({ preventScroll: true }) };
}
