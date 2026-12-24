/* SharePoint-Listen der Übungsplattform. Einzige Stelle, an der Namen und Spalten festgelegt sind.
   lernende: was Schülerkonten dürfen · „eigene“ = SharePoint-Einstellung „nur eigene Elemente lesen und bearbeiten“ */
export const SEITE = 'https://bbsiiklde.sharepoint.com/sites/HeLP';
const NIVEAUS = ['A', 'B', 'C'], IDX = { indexed: true };
export const LISTEN = {
  UE_Klassen: { lernende: 'lesen', spalten: [['Aktiv', 'janein', { an: true }]] },
  UE_Lernende: { lernende: 'eigene', spalten: [['Klasse', 'text', IDX]] },
  UE_Runden: { lernende: 'eigene', spalten: [['Klasse', 'text', IDX], ['Baustein', 'text', IDX], ['Niveau', 'auswahl', { werte: NIVEAUS }], ['Beginn', 'zeit', IDX],
    ['Gesamt', 'zahl'], ['Richtig', 'zahl'], ['Sekunden', 'zahl'], ['Details', 'mehrzeilig']] },
  UE_Auftraege: { lernende: 'lesen', spalten: [['Klasse', 'text', IDX], ['Baustein', 'text'], ['Niveau', 'auswahl', { werte: NIVEAUS }], ['Anzahl', 'zahl'], ['Von', 'zeit'], ['Bis', 'zeit'], ['Aktiv', 'janein', { an: true }]] },
  UE_Aufgaben: { lernende: 'lesen', spalten: [['Baustein', 'text', IDX], ['Niveau', 'auswahl', { werte: NIVEAUS }], ['Daten', 'mehrzeilig'], ['Quelle', 'text'], ['Aktiv', 'janein', { an: false }]] },
  // Nur Lehrkräfte sehen diese Liste. Daran erkennt die Seite, ob sie den Lehrerbereich zeigt; geschützt sind die Daten durch die Listenrechte.
  UE_Lehrkraefte: { lernende: null, spalten: [] },
};
export function spalte([name, typ, z = {}]) {
  const art = { text: { text: {} }, mehrzeilig: { text: { allowMultipleLines: true, textType: 'plain', linesForEditing: 6 } }, zahl: { number: {} }, janein: { boolean: {} },
    auswahl: { choice: { allowTextEntry: false, choices: z.werte, displayAs: 'dropDownMenu' } }, zeit: { dateTime: { format: 'dateTime', displayAs: 'standard' } } }[typ];
  return { name, ...art, ...(z.indexed ? { indexed: true } : {}), ...(typ === 'janein' ? { defaultValue: { value: z.an ? '1' : '0' } } : {}) };
}
export async function seitenweise(graph, pfad) { const v = []; while (pfad) { const r = await graph(pfad); v.push(...r.value); pfad = r['@odata.nextLink']; } return v; }
export async function seiteHolen(graph, adresse = SEITE) { const u = new URL(adresse); return graph(`/sites/${u.hostname}:${u.pathname.replace(/\/+$/, '')}?$select=id,displayName,webUrl`); }
export async function listenPruefen(graph, site) {
  const da = await seitenweise(graph, `/sites/${site.id}/lists?$select=id,displayName,webUrl&$top=200`), aus = [];
  for (const [name, def] of Object.entries(LISTEN)) {
    const l = da.find(x => x.displayName === name); if (!l) { aus.push({ name, id: null, fehlt: def.spalten.map(s => s[0]) }); continue; }
    const sp = await seitenweise(graph, `/sites/${site.id}/lists/${l.id}/columns`); aus.push({ name, id: l.id, webUrl: l.webUrl, fehlt: def.spalten.map(s => s[0]).filter(n => !sp.some(x => x.name === n)) });
  }
  return aus;
}
const RECHT = { scopes: ['Sites.Manage.All'] };
export const rechteLink = (id, seite = SEITE) => `${seite}/_layouts/15/user.aspx?obj=${encodeURIComponent(`{${id}},list`)}&List=${encodeURIComponent(`{${id}}`)}`;
export const erweitertLink = (id, seite = SEITE) => `${seite}/_layouts/15/advsetng.aspx?List=${encodeURIComponent(`{${id}}`)}`;
// Legt nur Fehlendes an. Ändert und löscht nie etwas Vorhandenes; darf beliebig oft laufen.
export async function listenAnlegen(graph, site, melden = () => {}) {
  for (const l of await listenPruefen(graph, site)) {
    const def = LISTEN[l.name];
    if (!l.id) { await graph(`/sites/${site.id}/lists`, { ...RECHT, json: { displayName: l.name, columns: def.spalten.map(spalte), list: { template: 'genericList' } } }); melden(`${l.name} angelegt`); }
    else for (const n of l.fehlt) { await graph(`/sites/${site.id}/lists/${l.id}/columns`, { ...RECHT, json: spalte(def.spalten.find(s => s[0] === n)) }); melden(`${l.name}: Spalte ${n} ergänzt`); }
  }
  return listenPruefen(graph, site);
}
