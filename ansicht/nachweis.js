/* Könnensnachweis üben: #/kn/<Thema> Auswahl · #/kn/<Thema>/<Niveau> Durchlauf.
   Während des Durchlaufs gibt es wie in der Prüfung keine Hilfe und keine Rückmeldung, danach zu jeder Aufgabe den Rechenweg. */
import { aktuelleKlasse } from '../kern/klasse.js';
import { THEMEN, BAUSTEINE, NIVEAUS } from '../kern/themen.js';
import { NACHWEIS, ZEITEN, anzahlVon, nachweisZiehen, nachweisAuswerten, antwortText, bestanden, durchlaeufe } from '../kern/nachweis.js';
import { pruefeAntwort, loesungText } from '../kern/aufgabe.js';
import { esc, formel, themaStil, motiv, datum, bildHtml, mal } from './ui.js';
import { eingabe } from './eingabe.js';
import { eigeneAufgaben } from './schueler.js';
const INHALT = { A: 'nur Rechnungen', B: 'Rechnungen und Textaufgaben', C: 'nur Textaufgaben' };
let minuten = ZEITEN[0];
// Der angefangene Durchlauf übersteht ein Neuladen, aber nicht das Schließen des Fensters
const merkort = ich => 'ue-kn:' + ich.id;
const lesen = ich => { try { return JSON.parse(sessionStorage.getItem(merkort(ich))); } catch { return null; } };
const merken = (ich, z) => { try { z ? sessionStorage.setItem(merkort(ich), JSON.stringify(z)) : sessionStorage.removeItem(merkort(ich)); } catch { } };
const uhr = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export async function nachweis(el, sp, ich, thema, niveau) {
  const t = THEMEN.find(x => x.id === thema), K = NACHWEIS[thema]; if (!t || !K) { location.hash = '#/'; return; }
  if (K[niveau]) return durchlauf(el, sp, ich, t, niveau);
  const alt = durchlaeufe((await sp.alle('UE_Runden')).filter(r => r.von === ich.id)).filter(x => x.thema === t), offen = lesen(ich), hier = offen && offen.thema === thema;
  el.innerHTML = `<main class="lernseite" style="${themaStil(t.farbe)}"><a class="zurueck" href="#/">Zur Übersicht</a><p class="ueberzeile">${motiv(t.id)}${esc(t.name)}</p><h1>Könnensnachweis üben</h1>
    <p class="leitfrage">Hier übst du wie im echten Könnensnachweis: mit Zeitlimit und ohne Tipps. Danach siehst du zu jeder Aufgabe den Rechenweg.</p>
    ${hier ? `<div class="auftrag"><b>${offen.fertig ? `Dein Ergebnis von Niveau ${offen.niveau} ist noch nicht gespeichert.` : `Du hast Niveau ${offen.niveau} angefangen.`}</b><span>${offen.fertig ? 'Öffne es, um es zu speichern.' : 'Die Zeit läuft weiter.'}</span><a class="knopf" href="#/kn/${thema}/${offen.niveau}">${offen.fertig ? 'Öffnen' : 'Weitermachen'}</a></div>` : ''}
    <div class="merke knregeln"><h3>Bevor du startest</h3><ul><li>Leg Papier und Stift bereit. Im echten Könnensnachweis gehört dein Rechenweg dazu.</li><li>Du kannst Aufgaben überspringen und später zurückgehen.</li><li>Ist die Zeit um, wird von allein abgegeben.</li></ul></div>
    <h2>Wie viel Zeit?</h2><div class="umschalter knzeit" role="group" aria-label="Zeitlimit">${ZEITEN.map(m => `<button data-m="${m}" aria-pressed="${m === minuten}">${m} Minuten</button>`).join('')}</div><p class="leise klein">Im Lauf des Halbjahres wird die Zeit im echten Könnensnachweis kürzer.</p>
    <h2>Niveau wählen und starten</h2><div class="niveaus">${Object.entries(K).map(([n, k]) => { const l = alt.filter(x => x.niveau === n).at(-1), z = anzahlVon(k); return `<a href="#/kn/${thema}/${n}" data-n="${n}"><span class="blatt ${l?.bestanden ? 'sitzt' : l ? 'dabei' : 'neu'}" style="--voll:${l ? l.bestanden ? 100 : 40 : 0}%"><i>${n}</i></span><span><b>${NIVEAUS[n]}</b><small>${z} Aufgaben, ${INHALT[n]}. Bestanden ab ${Math.ceil(z * k.grenze / 100)} richtigen.</small>${l ? `<small>Zuletzt ${l.richtig} von ${l.gesamt} richtig, ${l.bestanden ? 'geschafft' : 'noch nicht geschafft'}</small>` : ''}</span><em>Starten</em></a>`; }).join('')}</div>
    ${alt.length ? `<h2>Deine Durchläufe</h2><ul class="knliste">${alt.slice(-8).reverse().map(x => `<li><b>Niveau ${x.niveau}</b><span>${datum(x.zeit)}</span><span>${x.richtig} von ${x.gesamt} richtig</span><span class="${x.bestanden ? 'ja' : 'leise'}">${x.bestanden ? 'geschafft' : 'noch nicht geschafft'}</span></li>`).join('')}</ul>` : ''}</main>`;
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { minuten = +b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  // Starten heißt immer: neuer Durchlauf. Der angefangene geht nur über „Weitermachen“ weiter.
  el.querySelectorAll('[data-n]').forEach(a => a.onclick = () => merken(ich, null));
}

async function durchlauf(el, sp, ich, t, niveau) {
  const k = NACHWEIS[t.id][niveau]; let z = lesen(ich);
  if (!z || z.thema !== t.id || z.niveau !== niveau) { const liste = nachweisZiehen(t.id, niveau, await eigeneAufgaben(sp)), jetzt = Date.now(); z = { thema: t.id, niveau, liste, antworten: liste.map(() => null), sekunden: liste.map(() => 0), nr: 0, beginn: jetzt, ende: jetzt + minuten * 6e4 }; merken(ich, z); }
  const { liste } = z; let ab = Date.now(), takt = 0;
  const stoppen = () => { z.sekunden[z.nr] += (Date.now() - ab) / 1000; ab = Date.now(); };
  if (z.fertig || Date.now() >= z.ende) return abgeben();
  el.innerHTML = `<main class="uebung kn" style="${themaStil(t.farbe)}"><header><a href="#/kn/${t.id}" class="zurueck">Unterbrechen</a><b>${esc(t.name)} <span>Niveau ${niveau}</span></b><span class="knuhr" role="timer" aria-label="Restzeit"></span></header><nav class="nummern" aria-label="Aufgaben"></nav><div class="platz"></div></main>`;
  const platz = el.querySelector('.platz'), nummern = el.querySelector('.nummern'), anzeige = el.querySelector('.knuhr');
  const tick = () => { if (!el.isConnected) { clearInterval(takt); return; } const rest = z.ende - Date.now(); anzeige.textContent = uhr(rest); anzeige.classList.toggle('knapp', rest < 12e4); if (rest <= 0) { stoppen(); abgeben(true); } };
  const nummernMalen = () => { nummern.innerHTML = liste.map((_, i) => `<button data-nr="${i}" class="${z.antworten[i] == null ? '' : 'da'}" ${i === z.nr ? 'aria-current="step"' : ''} aria-label="Aufgabe ${i + 1}${z.antworten[i] == null ? '' : ', beantwortet'}">${i + 1}</button>`).join(''); nummern.querySelectorAll('button').forEach(b => b.onclick = () => gehe(+b.dataset.nr)); };
  const gehe = i => { stoppen(); z.nr = i; merken(ich, z); malen(); };
  function malen() {
    const i = z.nr, a = liste[i], letzte = i === liste.length - 1; nummernMalen();
    platz.innerHTML = `<article class="aufgabe"><p class="nr">Aufgabe ${i + 1} von ${liste.length}</p><p class="text">${formel(a.text)}</p>${bildHtml(a.bild)}<div class="eingabe"></div><p class="fast lesbar" role="status" hidden></p><div class="tun"><button class="knopf zwei" data-vor ${i ? '' : 'disabled'}>Zurück</button>${letzte ? '' : '<button class="knopf" data-weiter>Weiter</button>'}<button class="knopf ${letzte ? '' : 'zwei'}" data-ab>Abgeben</button></div></article>`;
    const $ = s => platz.querySelector(s), feld = $('.eingabe'), hinweis = $('.lesbar'), ein = eingabe(feld, a, { saat: a.saat || i * 97 + 5, vorher: z.antworten[i], geaendert: () => { z.antworten[i] = ein.wert(); hinweis.hidden = true; merken(ich, z); nummernMalen(); } });
    feld.addEventListener('focusout', () => { const w = z.antworten[i], r = w == null ? null : pruefeAntwort(a, w); hinweis.hidden = !r?.ungueltig; if (r?.ungueltig) hinweis.textContent = r.hinweis; });
    feld.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); letzte ? fragen() : gehe(i + 1); } });
    $('[data-vor]').onclick = () => gehe(i - 1); if (!letzte) $('[data-weiter]').onclick = () => gehe(i + 1); $('[data-ab]').onclick = fragen;
    if (matchMedia('(pointer:fine)').matches) ein.fokus();
  }
  function fragen() {
    const offen = z.antworten.filter(x => x == null).length, tun = platz.querySelector('.tun');
    tun.innerHTML = `<div class="knfrage" role="alert"><b>${offen ? `${offen === 1 ? 'Eine Aufgabe ist' : `${offen} Aufgaben sind`} noch offen.` : 'Alle Aufgaben sind beantwortet.'}</b><span>Nach der Abgabe kannst du nichts mehr ändern.</span></div><button class="knopf zwei" data-nein>Weiterrechnen</button><button class="knopf" data-ja>Jetzt abgeben</button>`;
    tun.querySelector('[data-nein]').onclick = malen; tun.querySelector('[data-ja]').onclick = () => { stoppen(); abgeben(); }; tun.querySelector('[data-ja]').focus({ preventScroll: true }); tun.scrollIntoView({ block: 'nearest' });
  }
  async function abgeben(zeitUm = false) {
    clearInterval(takt); zeitUm ||= !z.fertig && Date.now() >= z.ende; z.fertig = true; merken(ich, z); history.replaceState(null, '', `#/kn/${t.id}/fertig`); // Neuladen startet so keinen neuen Durchlauf
    const D = nachweisAuswerten(liste, z.antworten, z.sekunden), richtig = D.filter(x => x.ok).length, ja = bestanden(richtig, D.length, k.grenze), ueben = [...new Map(D.map((x, i) => [x.b, x]).filter(([, x]) => !x.ok)).values()], folge = { A: 'B', B: 'C' }[niveau];
    el.innerHTML = `<main class="lernseite kn" style="${themaStil(t.farbe)}"><article class="abschluss ${ja ? 'neu' : ''}"><span class="blatt ${ja ? 'sitzt' : 'dabei'}" style="--voll:${Math.round(richtig / D.length * 100)}%"><i>${niveau}</i></span><h1>${ja ? 'Das hätte gereicht!' : 'Das reicht noch nicht.'}</h1><p class="knpunkte"><b>${richtig} von ${D.length}</b> richtig (${Math.round(richtig / D.length * 100)} %)</p>
      <p>${zeitUm ? 'Die Zeit war um, deshalb wurde von allein abgegeben. ' : ''}Zum Bestehen brauchst du ${Math.ceil(D.length * k.grenze / 100)} richtige Aufgaben. Das hier war eine Übung und zählt nicht als Könnensnachweis.</p><p class="speichern" role="status">Wird gespeichert …</p>
      <div class="tun">${ja && folge ? `<a class="knopf" href="#/kn/${t.id}/${folge}">Weiter mit Niveau ${folge}</a>` : ''}<a class="knopf ${ja && folge ? 'zwei' : ''}" href="#/kn/${t.id}">Zur Auswahl</a></div></article>
      ${ueben.length ? `<h2>Das übst du jetzt am besten</h2><div class="uebungen">${ueben.map(x => `<section><h3>${esc(BAUSTEINE[x.b].name)}</h3><p><a href="#/b/${x.b}">Merksatz ansehen</a><a href="#/ueben/${x.b}/${x.n}">Niveau ${x.n} üben</a></p></section>`).join('')}</div>` : ''}
      <h2>Deine Aufgaben</h2><div class="knrueck">${D.map((x, i) => { const a = liste[i], w = a.loesungsweg || []; return `<details ${x.ok ? '' : 'open'}><summary><b>Aufgabe ${i + 1}</b><span class="${x.ok ? 'ja' : 'nein'}">${x.ok ? 'richtig' : x.leer ? 'nicht bearbeitet' : 'falsch'}</span></summary><p class="text">${formel(a.text)}</p>${bildHtml(a.bild)}<dl>${x.leer ? '' : `<dt>Deine Antwort</dt><dd>${formel(antwortText(a, z.antworten[i]))}</dd>`}${x.ok ? '' : `<dt>Richtig ist</dt><dd>${formel(loesungText(a))}</dd>`}</dl>${w.length ? `<h3>Rechenweg</h3><ol>${w.map(s => `<li>${formel(s)}</li>`).join('')}</ol>` : ''}</details>`; }).join('')}</div></main>`;
    scrollTo(0, 0); const m = el.querySelector('.speichern');
    const speichern = async () => {
      m.hidden = false; m.textContent = 'Wird gespeichert …';
      try { await sp.neu('UE_Runden', { Title: ich.name, Klasse: await aktuelleKlasse(sp, ich), Baustein: 'kn-' + t.id, Niveau: niveau, Beginn: new Date(z.beginn).toISOString(), Gesamt: D.length, Richtig: richtig, Sekunden: D.reduce((s, x) => s + x.t, 0), Details: JSON.stringify(D) }); merken(ich, null); m.hidden = true; }
      catch { m.innerHTML = 'Dein Ergebnis konnte nicht gespeichert werden. <button class="knopf zwei">Noch einmal versuchen</button>'; m.querySelector('button').onclick = speichern; }
    };
    await speichern();
  }
  takt = setInterval(tick, 500); tick(); malen();
}
