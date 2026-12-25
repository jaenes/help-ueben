/* Start und Wege: #/ Übersicht · #/la/<Lernaufgabe> · #/b/<Baustein> · #/ueben/<Baustein>/<Niveau> · #/kn/<Thema>/<Niveau> · #/lehrer/<Reiter>
   ?live meldet am Schulkonto an, sonst läuft der Probebetrieb mit erfundenen Daten in diesem Browser. */
import { demoSpeicher } from '../kern/speicher-demo.js';
import { spSpeicher } from '../kern/speicher-sp.js';
import { anmeldung } from '../kern/graph.js';
import { demoFuellen, demoIch } from '../kern/demo-daten.js';
import { aktuelleKlasse } from '../kern/klasse.js';
import { esc, person } from './ui.js';
import { start, lernaufgabe, baustein, ueben } from './schueler.js';
import { nachweis } from './nachweis.js';
import { lehrer } from './lehrer.js';
const app = document.querySelector('#app'), LIVE = new URLSearchParams(location.search).has('live');
// Manche Browser sperren den Speicher bei Dateien vom Desktop; dann hält die Probe bis zum Neuladen
function ablage() { try { localStorage.setItem('ue-test', '1'); localStorage.removeItem('ue-test'); return localStorage; } catch { const m = new Map(); return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; } }
let sp, ich, lehrkraft = false, abmelden = null;
const abKnopf = () => abmelden ? '<button class="knopf zwei" data-ab>Abmelden</button>' : '';
const abAn = () => app.querySelectorAll('[data-ab]').forEach(b => { b.onclick = async () => { b.disabled = true; try { await abmelden(); location.replace(location.pathname + '?live'); } catch (e) { b.disabled = false; b.textContent = 'Abmelden hat nicht geklappt'; } }; });

async function live() {
  let a, fehler = '';
  for (;;) {
    try { a ??= await anmeldung(); const k = a.konto(); if (k) { const s = await spSpeicher(a.graph); abmelden = a.abmelden; return { s, ich: { id: k.localAccountId, name: k.name || k.username } }; } } catch (e) { fehler = e.message; }
    await new Promise(weiter => { app.innerHTML = `<main class="anmelden"><img src="icon.png" alt="HeLP"><h1>HeLP Yourself</h1><p>Melde dich mit deinem Schulkonto an.</p><p class="nein" role="alert">${esc(fehler)}</p><button class="knopf">Mit Microsoft anmelden</button></main>`; app.querySelector('button').onclick = async () => { fehler = ''; try { a ??= await anmeldung(); await a.anmelden(); } catch (e) { fehler = e?.errorCode === 'user_cancelled' ? 'Die Anmeldung wurde abgebrochen.' : e.message; } weiter(); }; });
  }
}
async function klasseWaehlen() {
  const da = (await sp.alle('UE_Lernende')).find(x => x.von === ich.id); if (da) { ich.klasse = da.Klasse; return; }
  const k = (await sp.alle('UE_Klassen')).filter(x => x.Aktiv);
  await new Promise(w => { app.innerHTML = `<main class="anmelden"><img src="icon.png" alt="HeLP"><h1>In welcher Klasse bist du?</h1>${k.length ? `<div class="optionen">${k.map(x => `<button data-k="${esc(x.Title)}">${esc(x.Title)}</button>`).join('')}</div>` : '<p>Deine Lehrkraft hat noch keine Klasse angelegt.</p>'}${abmelden ? `<p class="leise">Angemeldet als ${esc(ich.name)}</p>${abKnopf()}` : ''}</main>`; abAn(); app.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { app.querySelectorAll('button').forEach(x => { x.disabled = true; }); await sp.neu('UE_Lernende', { Title: ich.name, Klasse: b.dataset.k }); ich.klasse = b.dataset.k; w(); }); });
}
let lauf = 0;
async function zeigen() {
  const n = ++lauf, [w, x, y] = location.hash.replace(/^#\/?/, '').split('/'), alsLehrer = w === 'lehrer' && lehrkraft;
  try {
    if (!alsLehrer) { if (ich.klasse) await aktuelleKlasse(sp, ich); else await klasseWaehlen(); }
    app.innerHTML = `<nav class="kopf"><a href="#/${alsLehrer ? 'lehrer' : ''}" class="marke"><img src="icon.png" alt="">HeLP Yourself</a>${sp.demo ? '<span class="probe">Probebetrieb mit erfundenen Daten</span>' : ''}<span class="rechts">${lehrkraft ? `<a class="knopf zwei" href="#/${alsLehrer ? '' : 'lehrer'}">${alsLehrer ? 'Schüleransicht' : 'Lehrerbereich'}</a>` : ''}${alsLehrer ? '' : `${person(ich.name)}<span class="wersteht"><span class="name">${esc(ich.name)}</span><span class="klasse">${esc(ich.klasse)}</span></span>`}${abKnopf()}</span></nav><div id="seite"><p class="laden">Einen Moment …</p></div>`;
    abAn(); document.body.className = alsLehrer ? 'lehrkraft' : ''; const s = document.createElement('div'); 
    app.querySelector('#seite').replaceChildren(s); s.innerHTML = '<p class="laden">Einen Moment …</p>'; scrollTo(0, 0);
    await (alsLehrer ? lehrer(s, sp, x, y) : w === 'la' ? lernaufgabe(s, sp, ich, x) : w === 'b' ? baustein(s, sp, ich, x) : w === 'ueben' ? ueben(s, sp, ich, x, y) : w === 'kn' ? nachweis(s, sp, ich, x, y) : start(s, sp, ich));
  } catch (e) { if (n === lauf) app.innerHTML = `<main class="anmelden"><h1>Das hat nicht geklappt</h1><p>${esc(e.message)}</p><button class="knopf">Neu laden</button>${abKnopf()}</main>`, app.querySelector('button').onclick = () => location.reload(), abAn(); }
}
if (LIVE) { const l = await live(); sp = l.s; ich = l.ich; lehrkraft = sp.sieht('UE_Lehrkraefte'); }
else { sp = demoSpeicher(ablage()); ich = { ...demoIch }; sp.ich = ich; lehrkraft = true; if (!(await sp.alle('UE_Klassen')).length) await demoFuellen(sp); sp.neuFuellen = () => demoFuellen(sp); }
addEventListener('hashchange', zeigen); zeigen();
