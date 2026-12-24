/* Anmeldung und Microsoft Graph (delegierte Rechte, kein App-Geheimnis). Gleiche App-Registrierung wie die HeLP-Schüler-App.
   Damit die Anmeldung klappt, muss die Adresse von anmelden.html dort als Umleitungs-URI (Typ SPA) eingetragen sein. */
export const SCHULE = { tenant: '709f1147-c4e4-44c6-873b-7ff10cc91a75', client: 'd3d87494-0289-452b-a2ad-2be864e43598' };
export async function anmeldung(cfg = SCHULE) {
  if (!window.msal) throw new Error('Der Anmeldebaustein konnte nicht geladen werden.');
  const pca = new msal.PublicClientApplication({
    auth: { clientId: cfg.client, authority: 'https://login.microsoftonline.com/' + cfg.tenant, redirectUri: new URL('anmelden.html', location.href).href },
    cache: { cacheLocation: 'localStorage' },
  });
  await pca.initialize();
  const konto = pca.getActiveAccount() || pca.getAllAccounts().find(k => k.tenantId === cfg.tenant);
  if (konto) pca.setActiveAccount(konto);
  async function token(scopes) {
    const account = pca.getActiveAccount();
    if (!account) throw new Error('Bitte zuerst anmelden.');
    try { return (await pca.acquireTokenSilent({ scopes, account })).accessToken; }
    catch (e) { if (e instanceof msal.InteractionRequiredAuthError) throw Object.assign(new Error('Die Microsoft-Anmeldung ist abgelaufen.'), { anmelden: true }); throw e; }
  }
  return {
    konto: () => pca.getActiveAccount(),
    async anmelden() { pca.setActiveAccount((await pca.loginPopup({ scopes: ['Sites.ReadWrite.All'], prompt: 'select_account' })).account); },
    // Meldet nur diese App ab. Beim nächsten Anmelden fragt Microsoft wieder nach dem Konto.
    async abmelden() { const account = pca.getActiveAccount(); await pca.clearCache({ account }); pca.setActiveAccount(null); },
    async graph(pfad, { method, json, scopes = ['Sites.ReadWrite.All'] } = {}) {
      const t = await token(scopes);
      const r = await fetch(/^https:/.test(pfad) ? pfad : 'https://graph.microsoft.com/v1.0' + pfad, {
        method: method || (json ? 'POST' : 'GET'), headers: { Authorization: 'Bearer ' + t, ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json && JSON.stringify(json) });
      if (!r.ok) { let m = r.statusText; try { m = (await r.json()).error?.message || m; } catch { } throw Object.assign(new Error(`Microsoft Graph (${r.status}): ${m}`), { status: r.status, warten: +r.headers.get('Retry-After') || 0 }); }
      return r.status === 204 ? null : r.json();
    },
  };
}
