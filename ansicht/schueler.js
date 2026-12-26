import { aktuelleKlasse } from '../kern/klasse.js';
import { THEMEN, BAUSTEINE, LERNAUFGABEN, NIVEAUS, laName, bereich } from '../kern/themen.js';
import { niveausVon, rundeZiehen, pruefeAntwort, loesungText, ausVorlage } from '../kern/aufgabe.js';
import { versuche, stand, empfehlung, bereitschaft, auftragStand, sicher, montag, tagVon, RUNDE, TAG } from '../kern/auswertung.js';
import { NACHWEIS } from '../kern/nachweis.js';
import { esc, formel, themaStil, motiv, datum, bildHtml, mal } from './ui.js';
import { eingabe } from './eingabe.js';
import { knacker } from './knacker.js';
const WOCHENZIEL = 40;
// So viele Aufgaben am Anfang einer Runde sind geführt: auf A der Rechenweg mit Lücken, bei Textaufgaben der Text in Schritten
const GEFUEHRT = { A: 4, B: 2, C: 0 };

export async function eigeneAufgaben(sp, alle = false) {
  return (await sp.alle('UE_Aufgaben')).filter(x => alle || x.Aktiv).flatMap(x => { try { return [{ ...JSON.parse(x.Daten), id: 'e' + x.id, eintrag: x }]; } catch { return []; } });
}
async function daten(sp, ich) {
  const [runden, auf, eigene] = await Promise.all([sp.alle('UE_Runden'), sp.alle('UE_Auftraege', { Klasse: ich.klasse }), eigeneAufgaben(sp)]), v = versuche(runden.filter(r => r.von === ich.id));
  return { v, eigene, auftraege: auf.filter(a => a.Aktiv && bereich(a.Baustein) && new Date(a.Bis).getTime() > sp.jetzt() - 3 * TAG).sort((a, b) => new Date(a.Bis) - new Date(b.Bis)), niveaus: id => niveausVon(id, eigene) };
}
const blatt = (s, n) => { const voll = s.art === 'sitzt' ? 100 : s.n ? Math.max(18, Math.min(85, Math.round(Math.min(1, s.n / RUNDE) * s.quote * 100))) : 0; return `<span class="blatt ${s.art}" style="--voll:${voll}%"><i>${n}</i></span>`; };
// Eine Übung zählt je Niveau einmal: „3 von 7 sitzen“
const laStand = (d, l) => { const x = l.bausteine.flatMap(b => d.niveaus(b.id).map(n => stand(d.v, b.id, n))); return { von: x.length, sitzt: x.filter(s => s.art === 'sitzt').length, dabei: x.some(s => s.n) }; };
const laKarte = (d, l) => { const s = laStand(d, l); return `<a href="#/la/${l.id}"><small>${laName(l)}</small><b>${esc(l.name)}</b><p>${formel(l.frage)}</p><span class="ziel"><i style="width:${s.sitzt / s.von * 100}%"></i></span><small>${s.sitzt ? `${s.sitzt} von ${s.von} Übungen sitzen` : s.dabei ? 'angefangen' : mal(l.bausteine.length, 'Übung', 'Übungen')}</small></a>`; };
const STAND = { neu: 'noch nicht geübt', dabei: 'angefangen', sitzt: 'sitzt' };

export async function start(el, sp, ich) {
  const d = await daten(sp, ich), { v } = d, e = empfehlung(v, d.niveaus), b = e && BAUSTEINE[e.baustein], woche = v.filter(x => x.zeit >= montag(sp.jetzt())), tage = new Set(woche.map(x => tagVon(x.zeit)));
  const auf = d.auftraege.map(a => ({ a, s: auftragStand(v, a), b: bereich(a.Baustein) })), offen = auf.filter(x => !x.s.fertig), mo = new Date(montag(sp.jetzt()));
  el.innerHTML = `<main class="heim"><section class="begruessung"><div><h1>Hallo ${esc(ich.name.split(' ')[0])}!</h1><p>${woche.length >= WOCHENZIEL ? 'Du hast dein Wochenziel geschafft. Stark!' : woche.length ? `Noch ${mal(WOCHENZIEL - woche.length, 'Aufgabe', 'Aufgaben')} bis zu deinem Wochenziel.` : 'Schön, dass du da bist. Such dir etwas aus oder starte mit dem Vorschlag.'}</p></div>
    <div class="woche" role="img" aria-label="${woche.length} von ${WOCHENZIEL} Aufgaben in dieser Woche, geübt an ${tage.size} Tagen"><div class="tage">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((n, i) => { const t = new Date(mo); t.setDate(t.getDate() + i); return `<span class="${tage.has(tagVon(t)) ? 'an' : ''} ${tagVon(t) === tagVon(sp.jetzt()) ? 'heute' : ''}"><i></i>${n}</span>`; }).join('')}</div><div class="ziel"><i style="width:${Math.min(100, woche.length / WOCHENZIEL * 100)}%"></i></div><small>${woche.length} von ${WOCHENZIEL} Aufgaben</small></div></section>
  ${offen.length ? `<section><h2>Von deiner Lehrkraft</h2><div class="auftraege">${offen.map(({ a, s, b }) => `<a class="auftrag" style="${themaStil(b.thema.farbe)}" href="${b.la ? `#/la/${b.id}` : `#/ueben/${b.id}/${a.Niveau}`}"><b>${esc(a.Title)}</b><span>${esc(b.thema.name)}: ${esc(b.name)}, Niveau ${a.Niveau}</span><div class="ziel"><i style="width:${s.n / a.Anzahl * 100}%"></i></div><small>${s.n} von ${a.Anzahl} Aufgaben, bis ${datum(a.Bis)}</small></a>`).join('')}</div></section>` : ''}
  ${b ? `<section class="weiter" style="${themaStil(b.thema.farbe)}"><div class="deko">${motiv(b.thema.id)}</div><div><p>${e.neu ? 'Dein nächster Schritt' : 'Mach hier weiter'}</p><h2>${esc(b.name)}</h2><p>${esc(b.thema.name)}${b.la ? ', ' + laName(b.la) : ''}, Niveau ${e.niveau} (${NIVEAUS[e.niveau]})</p></div><a class="knopf" href="#/ueben/${b.id}/${e.niveau}">${RUNDE} Aufgaben üben</a></section>` : ''}
  ${THEMEN.map(t => { const nv = ['A', 'B', 'C'].map(n => [n, bereitschaft(v, t, n, d.niveaus)]).filter(([, x]) => x.von); return `<section class="thema" style="${themaStil(t.farbe)}"><header><span class="zeichen">${motiv(t.id)}</span><h2>${esc(t.name)}</h2><p>${nv.map(([n, x]) => `<span class="${x.sitzt === x.von ? 'bereit' : ''}">Niveau ${n}: ${x.sitzt} von ${x.von}${x.sitzt === x.von ? ', bereit für den Könnensnachweis' : ''}</span>`).join('')}</p>${NACHWEIS[t.id] ? `<a class="knopf zwei" href="#/kn/${t.id}">Könnensnachweis üben</a>` : ''}</header>
    ${t.lernaufgaben ? `<div class="lernaufgaben">${t.lernaufgaben.map(l => laKarte(d, LERNAUFGABEN[l.id])).join('')}</div>` : `<div class="bausteine">${t.bausteine.map(b => { const s = d.niveaus(b.id).map(n => [n, stand(v, b.id, n)]); return `<a href="#/b/${b.id}" aria-label="${esc(b.name)}. ${s.map(([n, x]) => `Niveau ${n} ${STAND[x.art]}`).join(', ')}"><b>${esc(b.name)}</b><span aria-hidden="true">${s.map(([n, x]) => blatt(x, n)).join('')}</span></a>`; }).join('')}</div>`}</section>`; }).join('')}
  <p class="leise legende"><span class="blatt neu"><i>A</i></span> noch nicht geübt <span class="blatt dabei" style="--voll:45%"><i>A</i></span> angefangen <span class="blatt sitzt" style="--voll:100%"><i>A</i></span> sitzt: Von deinen letzten 8 Aufgaben waren mindestens 6 auf Anhieb richtig.</p></main>`;
}
const heim = b => b.la ? `#/la/${b.la.id}` : '#/';
const erklaerung = b => `<div class="merke"><h3>Merke</h3><p>${formel(b.merke)}</p></div><div class="beispiel"><h3>Beispiel</h3><ol>${b.beispiel.map(z => `<li>${formel(z)}</li>`).join('')}</ol></div>`;

export async function lernaufgabe(el, sp, ich, id) {
  const l = LERNAUFGABEN[id]; if (!l) { location.hash = '#/'; return; } const d = await daten(sp, ich), auf = d.auftraege.filter(a => a.Baustein === id).map(a => ({ a, s: auftragStand(d.v, a) })).filter(x => !x.s.fertig), alle = l.thema.lernaufgaben, i = alle.findIndex(x => x.id === id), nach = alle[i + 1];
  el.innerHTML = `<main class="lernseite" style="${themaStil(l.thema.farbe)}"><a class="zurueck" href="#/">Zur Übersicht</a><p class="ueberzeile">${motiv(l.thema.id)}${esc(l.thema.name)}, ${laName(l)}</p><h1>${esc(l.name)}</h1><p class="leitfrage">${formel(l.frage)}</p>
    ${auf.map(({ a, s }) => `<div class="auftrag"><b>${esc(a.Title)}</b><span>Übe auf Niveau ${a.Niveau}. Welche Übung du nimmst, entscheidest du.</span><div class="ziel"><i style="width:${s.n / a.Anzahl * 100}%"></i></div><small>${s.n} von ${a.Anzahl} Aufgaben, bis ${datum(a.Bis)}</small></div>`).join('')}
    <h2>Übungen</h2><div class="uebungen">${l.bausteine.map(b => `<section><div><h3><a href="#/b/${b.id}">${esc(b.name)}</a></h3></div><p>${d.niveaus(b.id).map(n => { const s = stand(d.v, b.id, n); return `<a href="#/ueben/${b.id}/${n}" aria-label="${esc(b.name)}, Niveau ${n} üben, ${STAND[s.art]}">${blatt(s, n)}<span>${NIVEAUS[n]}</span></a>`; }).join('')}</p></section>`).join('')}</div>
    ${l.videos.length ? `<h2>Videos dazu</h2><ul class="videos">${l.videos.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul><p class="leise klein">Die Videos öffnen sich auf YouTube.</p>` : ''}
    ${nach ? `<a class="knopf zwei naechste" href="#/la/${nach.id}">${nach.nr ? `Weiter zu ${laName(nach)}` : 'Weiter zum Abschluss'}</a>` : ''}</main>`;
}

export async function baustein(el, sp, ich, id) {
  const b = BAUSTEINE[id]; if (!b) { location.hash = '#/'; return; } const d = await daten(sp, ich);
  el.innerHTML = `<main class="lernseite" style="${themaStil(b.thema.farbe)}"><a class="zurueck" href="${heim(b)}">${b.la ? `Zu: ${esc(b.la.name)}` : 'Zur Übersicht'}</a><p class="ueberzeile">${motiv(b.thema.id)}${esc(b.thema.name)}${b.la ? ', ' + laName(b.la) : ''}</p><h1>${esc(b.name)}</h1><div class="erklaerung">${erklaerung(b)}</div>
    <h2>Wähle dein Niveau</h2><div class="niveaus">${d.niveaus(id).map(n => { const s = stand(d.v, id, n); return `<a href="#/ueben/${id}/${n}">${blatt(s, n)}<span><b>${NIVEAUS[n]}</b><small>${s.n ? `${mal(s.n, 'Aufgabe', 'Aufgaben')} geübt, ${STAND[s.art]}` : STAND.neu}</small></span><em>Üben</em></a>`; }).join('')}</div></main>`;
}

export async function ueben(el, sp, ich, id, niveau) {
  const b = BAUSTEINE[id], d = await daten(sp, ich); if (!b || !d.niveaus(id).includes(niveau)) { location.hash = '#/'; return; }
  const gesehen = d.v.filter(x => x.baustein === id && x.niveau === niveau), vorher = stand(d.v, id, niveau), liste = rundeZiehen(id, niveau, RUNDE, d.eigene, gesehen.slice(-20).map(x => x.q)), D = [];
  if (!liste.length) { location.hash = '#/b/' + id; return; }
  const beginn = new Date(sp.jetzt()).toISOString(); let i = 0, eintrag = null, kette = Promise.resolve(), speicherFehler = false, zusatz = 0;
  const felder = () => ({ Gesamt: D.length, Richtig: D.filter(sicher).length, Sekunden: D.reduce((s, x) => s + x.t, 0), Details: JSON.stringify(D) });
  const speichern = () => { kette = kette.then(async () => { if (!D.length) return; if (!eintrag) eintrag = (await sp.neu('UE_Runden', { Title: ich.name, Klasse: await aktuelleKlasse(sp, ich), Baustein: id, Niveau: niveau, Beginn: beginn, ...felder() })).id; else await sp.setzen('UE_Runden', eintrag, felder()); speicherFehler = false; }).catch(() => { speicherFehler = true; }).then(() => { const s = el.querySelector('.speichern'); if (s) s.hidden = !speicherFehler; }); return kette; };
  el.innerHTML = `<main class="uebung" style="${themaStil(b.thema.farbe)}"><header><a href="${heim(b)}" class="zurueck">Beenden</a><b>${b.text ? esc(b.thema.name) + ': ' : ''}${esc(b.name)} <span>Niveau ${niveau}</span></b><button class="knopf zwei" data-merk aria-expanded="false">Merksatz</button></header><div class="weg" role="img"></div><aside class="erklaerung" hidden>${erklaerung(b)}</aside><p class="speichern" role="alert" hidden>Dein Fortschritt konnte gerade nicht gespeichert werden. Übe ruhig weiter, bei der nächsten Aufgabe wird es noch einmal versucht.</p><div class="platz"></div></main>`;
  const platz = el.querySelector('.platz'), weg = el.querySelector('.weg'), merk = el.querySelector('[data-merk]');
  merk.onclick = () => { const a = el.querySelector('aside'); a.hidden = !a.hidden; merk.setAttribute('aria-expanded', !a.hidden); };
  const wegMalen = () => { weg.setAttribute('aria-label', `Aufgabe ${Math.min(i + 1, liste.length)} von ${liste.length}`); weg.innerHTML = liste.map((_, j) => `<i class="${D[j] ? sicher(D[j]) ? 'gut' : D[j].ok ? 'hilfe' : 'offen' : j === i ? 'jetzt' : ''}"></i>`).join(''); };

  function aufgabe() {
    const a = liste[i], saat = a.saat || i * 97 + D.length + 5, x = { q: a.id || +a.quelle, ...(a.saat ? { s: a.saat } : {}), ok: 0, v: 0, h: 0, t: 0 }; let ab = Date.now(), tipp = 0, zu = false; const lue = a.art === 'luecken', gefuehrt = lue || !!a.textaufgabe && !a.nochmal && i < GEFUEHRT[niveau]; wegMalen();
    platz.innerHTML = `<article class="aufgabe"><p class="nr">Aufgabe ${i + 1} von ${liste.length}${a.nochmal ? ', noch einmal ähnlich' : gefuehrt ? ', gemeinsam Schritt für Schritt' : ''}</p><p class="text">${formel(a.text)}</p>${bildHtml(a.bild)}<div class="knackplatz"></div><p class="rechnung" hidden></p><div class="eingabe"></div><div class="rueckmeldung" role="status"></div><ul class="tipps" hidden></ul><div class="tun"><button class="knopf" data-pruefen disabled>Prüfen</button>${a.textaufgabe ? '<button class="knopf zwei knack" data-knack>Text Schritt für Schritt knacken</button>' : ''}${a.tipps?.length || lue ? '<button class="knopf zwei" data-tipp>Tipp</button>' : ''}<button class="knopf zwei" data-loesung hidden>Lösung ansehen</button></div></article>`;
    const $ = s => platz.querySelector(s), feld = $('.eingabe'), rm = $('.rueckmeldung'), ein = eingabe(feld, a, { saat, geaendert: () => { $('[data-pruefen]').disabled = zu || ein.wert() == null; if (!zu) rm.innerHTML = ''; } });
    const text = $('.text');
    const ende = (ok, hinweis) => {
      zu = true; x.ok = ok ? 1 : 0; x.t = Math.min(300, Math.max(1, Math.round((Date.now() - ab) / 1000))); D[i] = x; ein.sperren(true); $('.knackplatz').innerHTML = ''; text.hidden = false; feld.hidden = false;
      // Nach einer angesehenen Lösung kommt eine ähnliche Aufgabe, damit das Verstandene gleich geübt wird
      if (!ok && zusatz < 2 && a.saat) { const n = ausVorlage(id, niveau, +a.quelle, (a.saat * 31 + 17) % 2147483647); liste.push({ ...n, nochmal: true }); zusatz++; }
      const t = a.textaufgabe, w = a.loesungsweg || [];
      rm.innerHTML = `<div class="urteil ${ok ? 'gut' : 'loesung'}"><h3>${ok ? sicher(x) ? ['Richtig!', 'Stimmt genau!', 'Sehr gut!', 'Das sitzt!'][i % 4] : 'Geschafft!' : 'So geht es'}</h3>${hinweis ? `<p>${formel(hinweis)}</p>` : ''}${ok || lue ? '' : `<p class="ergebnis">${formel(loesungText(a))}</p>`}${w.length && !(lue && ok) ? ok && sicher(x) ? `<details><summary>Rechenweg ansehen</summary><ol>${w.map(z => `<li>${formel(z)}</li>`).join('')}</ol></details>` : `<ol>${w.map(z => `<li>${formel(z)}</li>`).join('')}</ol>` : ''}${t?.antwortsatz ? `<p><b>Antwort:</b> ${formel(t.antwortsatz)}</p>` : ''}${t?.probe ? `<p><b>Probe:</b> ${formel(t.probe)}</p>` : ''}</div>`;
      $('.tipps').hidden = true; $('.tun').innerHTML = `<button class="knopf" data-weiter>${i + 1 < liste.length ? 'Nächste Aufgabe' : 'Runde abschließen'}</button>`; $('[data-weiter]').onclick = () => { i++; i < liste.length ? aufgabe() : fertig(); scrollTo({ top: 0 }); }; $('[data-weiter]').focus({ preventScroll: true }); $('.tun').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      wegMalen(); speichern();
    };
    const pruefen = () => {
      const w = ein.wert(); if (zu || w == null) return; const r = pruefeAntwort(a, w); if (r.weiter) { $('.tipps').innerHTML = ''; $('.tipps').hidden = true; $('[data-tipp]').hidden = false; ein.weiter(); rm.innerHTML = ''; return; } if (r.ungueltig || r.fast) { rm.innerHTML = `<p class="${r.fast ? 'fast' : 'falsch'}">${formel(r.hinweis)}</p>`; return; }
      x.v++; if (r.ok) return ende(true, r.hinweis); if (r.name || !x.f) x.f = r.name || x.f; if (!x.f) delete x.f; x.x = (r.antwort || (Array.isArray(w) ? w.join(' | ') : String(w))).slice(0, 80);
      // Beim Rechenweg mit Lücken sind Hinweis und Tipp derselbe Satz: nur einmal zeigen
      const schonDa = lue && !$('.tipps').hidden; if (lue) $('[data-tipp]').hidden = true;
      rm.innerHTML = `<p class="falsch">${formel(schonDa ? 'Das stimmt noch nicht. Lies den Tipp und rechne die rot markierte Lücke neu.' : r.hinweis)}</p>${a.textaufgabe && !x.h && !gefuehrt ? '<p>Tipp: Zerlege den Text Schritt für Schritt. Dann siehst du, welche Rechnung passt.</p>' : ''}`; if (x.v >= 2 || !a.tipps?.length && !lue) $('[data-loesung]').hidden = false; r.falsch ? ein.falsch(r.falsch) : ein.fokus();
    };
    $('[data-pruefen]').onclick = pruefen; feld.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); pruefen(); } });
    if ($('[data-tipp]')) $('[data-tipp]').onclick = ev => { x.h = Math.max(x.h, 1); const u = $('.tipps'); u.hidden = false; if (lue) { u.innerHTML = `<li>${formel(a.schritte[ein.schritt()].hilfe)}</li>`; ev.target.hidden = true; $('[data-loesung]').hidden = false; return; } u.insertAdjacentHTML('beforeend', `<li>${formel(a.tipps[tipp++])}</li>`); ev.target.textContent = 'Noch ein Tipp'; if (tipp >= a.tipps.length) { ev.target.hidden = true; $('[data-loesung]').hidden = false; } };
    $('[data-loesung]').onclick = () => { x.h = 3; ende(false); };
    if ($('[data-knack]')) $('[data-knack]').onclick = ev => { if (ev) x.h = Math.max(x.h, 2); text.hidden = true; feld.hidden = true; rm.innerHTML = ''; $('.tun').hidden = true; $('.tipps').hidden = true;
      knacker($('.knackplatz'), a, { saat, fertig: r => { text.hidden = false; feld.hidden = false; $('.tun').hidden = false; $('.tipps').hidden = !tipp; $('[data-knack]').hidden = true; if (r) { $('.rechnung').innerHTML = `<small>Deine Rechnung</small>${r}`; $('.rechnung').hidden = false; } ein.fokus(); } }); };
    // Geführte Textaufgaben öffnen die sechs Schritte von selbst. Das zählt nicht als Hilfe.
    if (gefuehrt && !lue) $('[data-knack]').onclick();
    else if (matchMedia('(pointer:fine)').matches) ein.fokus();
  }
  async function fertig() {
    await speichern(); const g = D.filter(sicher).length, h = D.filter(x => x.ok && !sicher(x)).length, o = D.length - g - h, s = stand([...d.v, ...D.map((x, k) => ({ ...x, baustein: id, niveau, zeit: Date.now() + k }))], id, niveau), nv = d.niveaus(id), naechst = nv[nv.indexOf(niveau) + 1], neu = s.art === 'sitzt' && vorher.art !== 'sitzt', fertigHier = s.art === 'sitzt' && !naechst, reihe = b.la ? LERNAUFGABEN[b.la.id].bausteine : [], folge = s.art === 'sitzt' ? reihe[reihe.findIndex(x => x.id === id) + 1] : null;
    platz.innerHTML = `<article class="abschluss ${neu ? 'neu' : ''}">${blatt(s, niveau)}<h1>${neu ? `${esc(b.name)}, Niveau ${niveau}, sitzt!` : g >= D.length * .75 ? 'Starke Runde!' : g + h >= D.length * .6 ? 'Gut drangeblieben!' : 'Runde geschafft!'}</h1><dl><div><dt>auf Anhieb richtig</dt><dd>${g}</dd></div><div><dt>mit Hilfe gelöst</dt><dd>${h}</dd></div><div><dt>Lösung angesehen</dt><dd>${o}</dd></div></dl><p>${s.art === 'sitzt' ? naechst ? `Du bist bereit für Niveau ${naechst}.` : 'Du hast das höchste Niveau geschafft.' : `Es sitzt, wenn von deinen letzten 8 Aufgaben mindestens 6 auf Anhieb richtig sind. Gerade sind es ${Math.round(s.quote * Math.min(8, s.n))}.`}</p>
      <div class="tun">${s.art === 'sitzt' && naechst ? `<a class="knopf" href="#/ueben/${id}/${naechst}">Weiter mit Niveau ${naechst}</a><button class="knopf zwei" data-noch>Noch eine Runde</button>` : `<button class="knopf ${fertigHier && folge ? 'zwei' : ''}" data-noch>Noch eine Runde</button>`}${folge ? `<a class="knopf ${fertigHier ? '' : 'zwei'}" href="#/b/${folge.id}">Nächste Übung: ${esc(folge.name)}</a>` : ''}<a class="knopf zwei" href="${heim(b)}">${b.la ? 'Zur Lernaufgabe' : 'Zur Übersicht'}</a></div></article>`;
    platz.querySelector('[data-noch]').onclick = () => ueben(el, sp, ich, id, niveau); wegMalen();
  }
  aufgabe();
}
