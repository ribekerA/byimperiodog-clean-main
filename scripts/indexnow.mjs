/**
 * Avisa Bing, Yandex e demais buscadores do protocolo IndexNow que as páginas
 * do site mudaram. A busca do ChatGPT usa o índice do Bing, então página nova
 * avisada aqui aparece lá em horas, não em semanas.
 *
 * Uso, depois de cada publicação:  node scripts/indexnow.mjs
 * A chave é pública por desenho do protocolo: o arquivo public/<chave>.txt
 * prova que o aviso veio do dono do domínio.
 */
const SITE = "https://byimperiodog.com.br";
const KEY = "17fe602384fd62865b3bf7564880f1bf";
const SITEMAPS = ["/sitemap.xml", "/sitemaps/posts.xml"];

// Logo depois do deploy o domínio ainda pode servir a versão anterior: espera
// o arquivo da chave aparecer por até 15 minutos.
let noAr = false;
for (let tentativa = 0; tentativa < 30 && !noAr; tentativa++) {
  const chave = await fetch(`${SITE}/${KEY}.txt`, { cache: "no-store" }).catch(() => null);
  noAr = Boolean(chave?.ok) && (await chave.text()).trim() === KEY;
  if (!noAr) await new Promise((r) => setTimeout(r, 30_000));
}
if (!noAr) {
  console.error("INDEXNOW: arquivo da chave não está no ar; nada enviado.");
  process.exit(1);
}

const urls = new Set();
for (const caminho of SITEMAPS) {
  const xml = await (await fetch(SITE + caminho)).text();
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (loc.startsWith(SITE)) urls.add(loc.trim());
  }
}

if (urls.size === 0) {
  console.error("INDEXNOW: sitemap vazio; nada enviado.");
  process.exit(1);
}

const resposta = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: [...urls],
  }),
});
console.log(`INDEXNOW ${resposta.status}: ${urls.size} URLs enviadas`);
process.exit(resposta.ok ? 0 : 1);
