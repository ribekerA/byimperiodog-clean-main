// Exporta apenas HTML público já gerado pelo Next. Nenhum servidor ou chave
// é necessário para servir a prévia de contingência.
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = process.cwd();
const destination = path.resolve(process.argv[2] ?? "");
if (!process.argv[2] || fs.existsSync(destination)) {
  throw new Error("Informe um diretório de destino novo.");
}

const build = path.join(root, ".next");
const { routes } = require(path.join(build, "prerender-manifest.json"));
const publicRoutes = Object.keys(routes).filter((route) =>
  !/^\/(?:_|api(?:\/|$)|admin(?:\/|$)|contract(?:\/|$)|obrigado(?:\/|$))/.test(route) &&
  fs.existsSync(path.join(build, "server/app", route === "/" ? "index.html" : route + ".html"))
);
const publicRouteSet = new Set(publicRoutes);
const maxAssetBytes = 25 * 1024 * 1024;
const origin = "https://byimperiodog.com.br";
const labels = {
  "pt-BR": ["Início", "Filhotes", "Contato", "Fale conosco pelo WhatsApp.", "Fale pelo WhatsApp ou ligue para falar com a criadora."],
  en: ["Home", "Puppies", "Contact", "Contact us on WhatsApp.", "Contact the breeder by WhatsApp or phone."],
  es: ["Inicio", "Cachorros", "Contacto", "Escríbenos por WhatsApp.", "Habla con la criadora por WhatsApp o por teléfono."],
};
const styles = [
  "body{padding-top:0!important}",
  ".hm-cabecalho{position:relative!important;inset:auto!important;background:#04200f!important}",
  ".hm-cabecalho .hm-horario{position:static!important}",
  "body:has(.vt-cabecalho) .vt-topo{margin-top:0}",
  ".hm-cabecalho .hm-logo{margin-inline-start:0}",
  ".preview-mobile-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:8px 24px;padding:2px 12px 12px}",
  ".preview-mobile-nav a,.preview-whatsapp a{font-weight:700;text-decoration:underline}",
  ".preview-whatsapp{margin:1rem 0}",
  "@media(min-width:1024px){.preview-mobile-nav{display:none}}",
].join("\n");

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function staticResource(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return value;
  const url = new URL(value, origin);
  if (url.pathname === "/_next/image") return staticResource(url.searchParams.get("url"));
  const hashed = url.pathname.startsWith("/_next/static/");
  const relative = decodeURIComponent(url.pathname).slice(hashed ? "/_next/static/".length : 1);
  const sourceRoot = hashed ? path.join(build, "static") : path.join(root, "public");
  const source = path.resolve(sourceRoot, relative);
  if (!source.startsWith(sourceRoot + path.sep) || !fs.existsSync(source)) return null;
  const stat = fs.statSync(source);
  if (!stat.isFile() || stat.size > maxAssetBytes) return null;
  const output = path.join(destination, url.pathname);
  if (!fs.existsSync(output)) {
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.copyFileSync(source, output);
    if (source.endsWith(".css")) {
      for (const [, asset] of fs.readFileSync(source, "utf8").matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        const referenced = new URL(asset, url);
        if (referenced.origin === origin) staticResource(referenced.pathname);
      }
    }
  }
  return url.pathname;
}

const relativeResourceAttrs = { img: "src", source: "src", video: "src", audio: "src", track: "src" };
for (const route of publicRoutes) {
  const page = new JSDOM(fs.readFileSync(path.join(build, "server/app", route === "/" ? "index.html" : route + ".html"), "utf8"));
  const document = page.window.document;
  const isEnglish = route === "/en" || route.startsWith("/en/");
  const isSpanish = route === "/es" || route.startsWith("/es/");
  const language = isEnglish ? "en" : isSpanish ? "es" : "pt-BR";
  const [home, puppies, contact, writeUs, callUs] = labels[language];
  const siteLinks = isEnglish ? ["/en", "/en/puppies", "/en/contact"] :
    isSpanish ? ["/es", "/es/cachorros", "/es/contacto"] : ["/", "/filhotes", "/contato"];
  const whatsapp = document.querySelector('a[href^="https://wa.me/"]')?.getAttribute("href");
  const isContact = route === siteLinks[2];

  document.querySelectorAll('script:not([type="application/ld+json"]), link[rel="modulepreload"], link[as="script"], link[as="image"]').forEach((el) => el.remove());
  const robots = document.querySelector('meta[name="robots"]') ?? document.createElement("meta");
  robots.name = "robots";
  robots.content = "noindex, nofollow";
  document.head.append(robots);
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.append(style);

  const nav = document.createElement("nav");
  nav.className = "preview-mobile-nav";
  nav.setAttribute("aria-label", "Menu");
  [home, puppies, contact].forEach((label, i) => {
    const item = document.createElement("a");
    item.href = siteLinks[i];
    item.textContent = label;
    nav.append(item);
  });
  document.querySelector("header.hm-cabecalho")?.append(nav);

  if (isContact) {
    document.querySelector("main h1").textContent = callUs;
    const form = document.querySelector("main form");
    const section = form?.closest("section");
    if (section?.querySelectorAll("h2").length === 1) section.remove();
  }
  for (const form of document.querySelectorAll("form")) {
    const substitute = document.createElement("p");
    substitute.className = "preview-whatsapp";
    if (whatsapp) {
      const link = document.createElement("a");
      link.href = whatsapp;
      link.textContent = writeUs;
      substitute.append(link);
    }
    form.replaceWith(substitute);
  }
  for (const button of document.querySelectorAll("button")) button.remove();
  document.querySelectorAll('link[rel="stylesheet"], link[rel*="icon"], link[as="font"]').forEach((element) => {
    const value = staticResource(element.getAttribute("href"));
    if (value) element.setAttribute("href", value);
  });
  for (const element of document.querySelectorAll("img,source,video,audio,track")) {
    element.removeAttribute("srcset");
    element.removeAttribute("sizes");
    const key = relativeResourceAttrs[element.localName];
    if (element.hasAttribute(key)) {
      const value = staticResource(element.getAttribute(key));
      if (value) element.setAttribute(key, value);
      else element.removeAttribute(key);
    }
    const poster = staticResource(element.getAttribute("poster"));
    if (poster) element.setAttribute("poster", poster);
  }
  for (const anchor of document.querySelectorAll('a[href^="/"]:not([href^="//"])')) {
    const url = new URL(anchor.getAttribute("href"), origin);
    if (!publicRouteSet.has(url.pathname) && !staticResource(url.pathname)) {
      anchor.removeAttribute("href");
    }
  }
  const html = route === "/" ? "index.html" : route.slice(1) + ".html";
  write(path.join(destination, html), page.serialize());
  page.window.close();
}

// Uma prévia em endereço temporário não deve competir com o domínio oficial.
write(path.join(destination, "robots.txt"), "User-agent: *\nDisallow: /\n");
write(path.join(destination, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
write(path.join(destination, "404.html"), '<!doctype html><html lang="pt-BR"><meta charset="UTF-8"><title>Página indisponível</title><h1>Página indisponível nesta prévia</h1><p><a href="/">Voltar ao início</a></p></html>');
console.log(`${publicRoutes.length} páginas públicas exportadas para ${destination}`);
