/* Baut die Probeversion als eine einzige HTML-Datei, die sich per Doppelklick öffnen lässt (ohne Anmeldung, erfundene Daten).
   Jedes Modul wird zu einer Funktion, Importe werden zu Zuweisungen. Aufruf: npm run einzeldatei */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
const wurzel = resolve(dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..'), lies = p => readFileSync(join(wurzel, p), 'utf8'), fertig = new Map(), teile = [];
const b64 = p => readFileSync(join(wurzel, p)).toString('base64');
function modul(p) {
  if (fertig.has(p)) return fertig.get(p); const name = 'M_' + p.replace(/\W/g, '_'); fertig.set(p, name); let s = lies(p); const namen = [];
  s = s.replace(/^import \{([^}]+)\} from '([^']+)';?$/gm, (_, n, von) => `const {${n.replace(/ as /g, ': ')}} = ${modul(join(dirname(p), von))};`);
  s = s.replace(/^export ((?:async )?(?:function|const|let) )([A-Za-z_$][\w$]*)/gm, (_, a, n) => { namen.push(n); return a + n; });
  // „export const A = …, B = …;“ in einer Zeile: weitere Namen dieser Zeile mitnehmen
  for (const [, , z] of lies(p).matchAll(/^export const ([A-Z]+) = [^,;]+, ([A-Z]+) = /gm)) namen.push(z);
  if (/^\s*(import|export)\b/m.test(s)) throw new Error(`Nicht umgesetzt in ${p}: ${s.match(/^\s*(import|export)\b.*/m)[0].slice(0, 80)}`);
  teile.push(p === 'ansicht/app.js' ? `(async () => {\n${s}\n})();` : `const ${name} = (() => {\n${s}\nreturn { ${namen.join(', ')} };\n})();`); return name;
}
modul('ansicht/app.js');
const icon = `data:image/png;base64,${b64('icon.png')}`, katexCss = lies('katex/katex.min.css').replace(/src:url\(([^)]+\.woff2)\)[^;}]*/g, (_, f) => `src:url(data:font/woff2;base64,${b64('katex/' + f.replace(/["']/g, ''))}) format("woff2")`), js = s => s.replace(/<\/script/gi, '<\\/script');
const html = `<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HeLP Yourself (Probe)</title><link rel="icon" href="${icon}"><style>${katexCss}</style><style>${lies('stil.css')}</style></head>\n<body><div id="app"></div><script>${js(lies('katex/katex.min.js'))}</script><script>\n${js(teile.join('\n').replaceAll('src="icon.png"', `src="${icon}"`))}\n</script></body></html>`;
writeFileSync(join(wurzel, 'HeLP-Ueben-Probe.html'), html); console.log(`HeLP-Ueben-Probe.html, ${Math.round(html.length / 1024)} KB`);
