/* SharePoint über Microsoft Graph, gleiche Schnittstelle wie der Demo-Speicher.
   graph(pfad, { method, json }) wirft Fehler mit .status und .warten (Sekunden bei Drosselung). */
import { LISTEN, SEITE, seitenweise, seiteHolen } from './listen.js';
// So lange gilt Gelesenes ohne neue Abfrage; eigenes Schreiben verwirft den Zwischenstand sofort
const FRISCH = { UE_Runden: 2e4, UE_Lernende: 6e4, UE_Klassen: 3e5, UE_Auftraege: 6e4, UE_Aufgaben: 12e4, UE_Lehrkraefte: 3e5 };
// „Nur eigene Einträge“ gilt für jede App ohne dieses Recht, auch wenn die angemeldete Person mehr darf. Nur Lehrkräfte fordern es an.
const ALLE_SEHEN = ['Sites.Manage.All'];
const pause = ms => new Promise(r => setTimeout(r, ms));

export async function spSpeicher(graphRoh, { seite = SEITE, warte = pause } = {}) {
  let recht = {};
  async function graph(pfad, opt) {
    for (let n = 0; ; n++) try { return await graphRoh(pfad, { ...opt, ...recht }); }
    catch (e) { if (![429, 503, 504].includes(e.status) || n >= 4) throw e; await warte((e.warten || 2 ** n) * 1000); }
  }
  const site = await seiteHolen(graph, seite);
  const da = await seitenweise(graph, `/sites/${site.id}/lists?$select=id,displayName&$top=200`);
  const ids = Object.fromEntries(da.filter(l => LISTEN[l.displayName]).map(l => [l.displayName, l.id]));
  if (ids.UE_Lehrkraefte) recht = { scopes: ALLE_SEHEN };
  const pfad = liste => { if (!ids[liste]) throw new Error(`Dieses Konto hat keinen Zugriff auf ${liste}.`); return `/sites/${site.id}/lists/${ids[liste]}/items`; };
  const cache = new Map(), horcher = new Set(), reihe = new Map(); let versatz = 0;
  const eintrag = x => ({ ...x.fields, id: String(x.id), geaendert: x.lastModifiedDateTime, von: x.createdBy?.user?.id || '', vonName: x.createdBy?.user?.displayName || '' });
  const geschrieben = liste => { for (const k of cache.keys()) if (k.startsWith(liste + '|')) cache.delete(k); horcher.forEach(f => f()); };
  // Änderungen am selben Eintrag nacheinander, damit eine ältere Antwort nie eine neuere überschreibt
  const nacheinander = (k, f) => { const p = (reihe.get(k) || Promise.resolve()).catch(() => {}).then(f); reihe.set(k, p); p.catch(() => {}).then(() => { if (reihe.get(k) === p) reihe.delete(k); }); return p; };

  return {
    demo: false,
    sieht: liste => !!ids[liste],
    jetzt: () => Date.now() + versatz,
    async alle(liste, filter = {}) {
      const indiziert = Object.entries(filter).filter(([f]) => LISTEN[liste].spalten.some(s => s[0] === f && s[2]?.indexed));
      const q = indiziert.map(([f, w]) => `fields/${f} eq '${String(w).replace(/'/g, "''")}'`).join(' and '), k = `${liste}|${q}`, c = cache.get(k);
      let p = c && Date.now() - c.t < FRISCH[liste] ? c.p : null;
      if (!p) {
        p = seitenweise(graph, `${pfad(liste)}?$expand=fields&$top=500${q ? `&$filter=${encodeURIComponent(q)}` : ''}`).then(v => v.map(eintrag).sort((a, b) => a.id - b.id));
        cache.set(k, { t: Date.now(), p }); p.catch(() => { if (cache.get(k)?.p === p) cache.delete(k); });
      }
      return (await p).filter(x => Object.entries(filter).every(([f, w]) => x[f] === w)).map(x => ({ ...x }));
    },
    async eins(liste, id) {
      try { return eintrag(await graph(`${pfad(liste)}/${encodeURIComponent(id)}?$expand=fields`)); }
      catch (e) { if (e.status === 404) return null; throw e; }
    },
    async neu(liste, felder) {
      const t0 = Date.now(), x = await graph(pfad(liste), { method: 'POST', json: { fields: Object.fromEntries(Object.entries(felder).filter(([, w]) => w != null)) } });
      // Geräteuhr mit der Uhr von SharePoint abgleichen, nur bei deutlicher Abweichung
      const v = Date.parse(x.createdDateTime) - (t0 + Date.now()) / 2; if (Number.isFinite(v)) versatz = Math.abs(v) > 5e3 ? v : 0;
      geschrieben(liste); return eintrag({ ...x, fields: { ...felder, ...x.fields } });
    },
    setzen: (liste, id, felder) => nacheinander(liste + id, async () => { await graph(`${pfad(liste)}/${encodeURIComponent(id)}/fields`, { method: 'PATCH', json: felder }); geschrieben(liste); }),
    weg: (liste, id) => nacheinander(liste + id, async () => { try { await graph(`${pfad(liste)}/${encodeURIComponent(id)}`, { method: 'DELETE' }); } catch (e) { if (e.status !== 404) throw e; } geschrieben(liste); }),
    abo(f) { horcher.add(f); return () => horcher.delete(f); },
  };
}
