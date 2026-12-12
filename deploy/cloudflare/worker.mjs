import { DurableObject } from "cloudflare:workers";
import netlifyConfig from "../../netlify.toml";
import { ALVOS } from "../../netlify/functions/cron-due.mjs";
import { PUBLIC_BUILD_VARIABLES } from "./build-env.mjs";

const PUBLIC_ORIGIN = "https://byimperiodog.com.br";
const PREVIEW_HOST = "imperio-site-completo.byimperiodog.workers.dev";
const CONTAINER_ORIGIN = "http://container";
const NEXT_PORT = 8080;
const IDLE_TIMEOUT_MS = 120_000;

const runtimeNames = [
  ...PUBLIC_BUILD_VARIABLES,
  "ADMIN_ALLOWED_EMAILS", "ADMIN_EMAIL", "ADMIN_LOGIN_THROTTLE_SECRET", "ADMIN_PASS",
  "ADMIN_SESSION_SECRET", "ANALYTICS_OUTBOX", "ANTHROPIC_API_KEY", "APP_ENV",
  "AZURE_OPENAI_KEY", "CLARITY_ID", "CMS_DRIVER", "CONTRACT_LINK_SECRET", "CRON_SECRET",
  "DISABLE_ANALYTICS", "FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET", "FACEBOOK_PIXEL_ID",
  "GA4_ID", "GOOGLE_ADS_API_VERSION", "GOOGLE_ADS_DEVELOPER_TOKEN", "GOOGLE_ADS_ID",
  "GOOGLE_ADS_LOGIN_CUSTOMER_ID", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET",
  "GOOGLE_SEARCH_CONSOLE_SITE_URL", "GOOGLE_SERVICE_ACCOUNT_KEY", "GOOGLE_VERIFY", "GROQ_API_KEY",
  "GTM_ID", "HOTJAR_ID", "INTEGRATIONS_DEFAULT_USER_ID", "INTEGRATIONS_ENCRYPTION_KEY",
  "INTERNAL_API_TOKEN", "LOG_LEVEL", "MEDIA_LIKE_SECRET", "META_VERIFY",
  "NEXT_PUBLIC_APP_ENV", "NEXT_PUBLIC_BASE_URL", "NEXT_PUBLIC_CONTACT_EMAIL",
  "NEXT_PUBLIC_DISABLE_ANALYTICS", "NEXT_PUBLIC_FORCE_ANALYTICS", "NEXT_PUBLIC_INSTAGRAM_URL",
  "NEXT_PUBLIC_WA_DISPLAY", "NEXT_PUBLIC_WA_PHONE", "NEXT_PUBLIC_YOUTUBE_URL", "OPENAI_API_KEY",
  "OPENAI_BASE_URL", "OPENAI_LEAD_MODEL", "OPENAI_VISION_MODEL", "PINTEREST_ID",
  "PUBLIC_RATE_LIMIT_SECRET", "RESEND_API_KEY", "RESEND_FROM", "SUPABASE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY", "TIKTOK_AUTH_URL", "TIKTOK_CLIENT_ID", "TIKTOK_PIXEL_ID",
  "WA_ACCESS_TOKEN", "WA_AGENT_AUTOREPLY", "WA_APP_SECRET", "WA_PHONE_NUMBER_ID",
  "WA_VERIFY_TOKEN", "ZAPSIGN_API_TOKEN", "ZAPSIGN_WEBHOOK_SECRET",
];

const legacyRedirects = netlifyConfig.split(/^\s*\[\[redirects\]\]\s*$/m).slice(1).flatMap((block) => {
  const from = block.match(/^\s*from\s*=\s*"([^"]+)"/m)?.[1];
  const to = block.match(/^\s*to\s*=\s*"([^"]+)"/m)?.[1];
  const status = Number(block.match(/^\s*status\s*=\s*(\d+)/m)?.[1]);
  // The Worker handles the canonical host below. Next owns the admin login flow.
  if (!from || !to?.startsWith("/") || from === "/admin" || status !== 301) return [];
  const pattern = from.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return [{ pattern: new RegExp(`^${pattern}$`), to }];
});

export class ImperioSite extends DurableObject {
  async fetch(request) {
    this.starting ??= this.ensureReady().finally(() => { this.starting = undefined; });
    await this.starting;

    const publicUrl = new URL(request.url);
    const upstream = new URL(CONTAINER_ORIGIN);
    upstream.pathname = publicUrl.pathname;
    upstream.search = publicUrl.search;
    const headers = new Headers(request.headers);
    headers.delete("host");
    headers.set("x-forwarded-host", publicUrl.host);
    headers.set("x-forwarded-proto", "https");
    headers.set("x-forwarded-port", "443");
    headers.delete("x-forwarded-for");
    const clientIp = request.headers.get("cf-connecting-ip");
    if (clientIp) headers.set("x-forwarded-for", clientIp);

    const response = await this.ctx.container.getTcpPort(NEXT_PORT).fetch(
      new Request(upstream, new Request(request, { headers, redirect: "manual" })),
    );
    const location = response.headers.get("location");
    if (!location) return response;
    const redirect = new URL(location, upstream);
    if (!["container", "localhost", "127.0.0.1", "0.0.0.0"].includes(redirect.hostname)) return response;
    redirect.protocol = "https:";
    redirect.host = publicUrl.host;
    redirect.port = "";
    const result = new Response(response.body, response);
    result.headers.set("location", redirect.toString());
    return result;
  }

  async ensureReady() {
    const container = this.ctx.container;
    if (!container.running) {
      const env = Object.fromEntries(runtimeNames.filter((name) => typeof this.env[name] === "string").map(
        (name) => [name, this.env[name]],
      ));
      container.start({
        enableInternet: true,
        env: { ...env, NEXT_PUBLIC_SITE_URL: PUBLIC_ORIGIN, SITE_ORIGIN: PUBLIC_ORIGIN, URL: PUBLIC_ORIGIN },
      });
    }
    await container.setInactivityTimeout(IDLE_TIMEOUT_MS);
    const port = container.getTcpPort(NEXT_PORT);
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        const response = await port.fetch(`${CONTAINER_ORIGIN}/favicon.ico`, {
          method: "HEAD", signal: AbortSignal.timeout(750),
        });
        if (response.status < 500) return;
      } catch {
        // A cold container may be running before Node.js opens its HTTP port.
      }
      await scheduler.wait(250);
    }
    throw new Error("Next.js did not open its HTTP port");
  }
}

// Bing e Google cortam títulos acima de ~70 letras. Quando o título da página
// passa disso, sai só o final " | By Imperio Dog" (a marca continua no
// og:site_name e nos dados estruturados); as palavras-chave ficam intactas.
const LIMITE_TITULO = 70;
const SUFIXO_MARCA = / \| By Imperio Dog$/;
class TituloCurto {
  texto = "";
  text(pedaco) {
    this.texto += pedaco.text;
    pedaco.remove();
    if (!pedaco.lastInTextNode) return;
    const completo = this.texto;
    const legivel = completo.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
    const curto = [...legivel].length > LIMITE_TITULO ? completo.replace(SUFIXO_MARCA, "") : completo;
    pedaco.after(curto, { html: true });
    this.texto = "";
  }
}
// Arquivos que não mudam (código do site, fontes e fotos) ficam no cache da
// Cloudflare perto de quem visita, em vez de sair sempre do container
// (11/12/2026: o teste do Google registrou fotos e scripts com tempo esgotado).
const ESTATICO = /^\/_next\/static\/|\.(?:webp|avif|jpe?g|png|gif|svg|ico|woff2?)$/i;
function chaveDoCache(url, request) {
  const chave = new URL(url.pathname + url.search, PUBLIC_ORIGIN);
  if (url.pathname === "/_next/image") {
    // A mesma foto sai em AVIF, WebP ou original conforme o navegador aceita.
    const aceita = request.headers.get("accept") || "";
    chave.searchParams.set("__formato", aceita.includes("image/avif") ? "avif" : aceita.includes("image/webp") ? "webp" : "original");
  }
  return new Request(chave.toString());
}
function encurtarTitulo(response) {
  if (!(response.headers.get("content-type") || "").includes("text/html")) return response;
  return new HTMLRewriter().on("head > title", new TituloCurto()).transform(response);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const isPreview = url.hostname === PREVIEW_HOST;
    const isWww = url.hostname === "www.byimperiodog.com.br";
    // Links antigos com http:// no domínio principal seguem para o https, sem perder a página.
    const isHttpApex = url.protocol === "http:" && url.hostname === new URL(PUBLIC_ORIGIN).hostname;
    if (!isPreview && !isWww && !isHttpApex && url.origin !== PUBLIC_ORIGIN) return new Response(null, { status: 404 });
    if (isWww || isHttpApex) return Response.redirect(`${PUBLIC_ORIGIN}${url.pathname}${url.search}`, 301);

    if (isPreview && url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
    }
    if (request.method === "GET" || request.method === "HEAD") {
      const redirect = legacyRedirects.find(({ pattern }) => pattern.test(url.pathname));
      if (redirect) return Response.redirect(new URL(`${redirect.to}${url.search}`, url), 301);
    }

    // robots.txt e llms.txt saem do cache da Cloudflare (1 hora). Gerados no
    // container, às vezes levavam 6 s e o teste do Google dava "robots.txt
    // inválido" por tempo esgotado (11/12/2026). Robô que não lê o robots.txt
    // a tempo pode adiar o rastreio do site inteiro.
    const textoDeRobo = !isPreview && request.method === "GET" && (url.pathname === "/robots.txt" || url.pathname === "/llms.txt");
    if (textoDeRobo) {
      const chave = new Request(`${PUBLIC_ORIGIN}${url.pathname}`);
      const guardado = await caches.default.match(chave);
      if (guardado) return guardado;
      try {
        const original = await env.SITE_CONTAINER.getByName("site").fetch(request);
        if (!original.ok) return original;
        const resposta = new Response(original.body, original);
        resposta.headers.set("cache-control", "public, max-age=3600");
        ctx.waitUntil(caches.default.put(chave, resposta.clone()));
        return resposta;
      } catch {
        return new Response("Serviço temporariamente indisponível.", {
          status: 503, headers: { "retry-after": "30", "cache-control": "no-store" },
        });
      }
    }

    if (!isPreview && request.method === "GET" && (url.pathname === "/_next/image" || ESTATICO.test(url.pathname))) {
      const chave = chaveDoCache(url, request);
      const guardado = await caches.default.match(chave);
      if (guardado) return guardado;
      try {
        const original = await env.SITE_CONTAINER.getByName("site").fetch(request);
        const regra = original.headers.get("cache-control") || "";
        if (original.status === 200 && regra.includes("public") && !/no-store|private/.test(regra)) {
          ctx.waitUntil(caches.default.put(chave, original.clone()));
        }
        return original;
      } catch {
        return new Response("Serviço temporariamente indisponível.", {
          status: 503, headers: { "retry-after": "30", "cache-control": "no-store" },
        });
      }
    }

    // Páginas públicas que o próprio site marca como compartilháveis
    // (s-maxage) ficam prontas no cache da Cloudflare: abrem na hora e são
    // renovadas em segundo plano a cada 5 minutos, então preço e vitrine
    // continuam em dia (11/12/2026). Navegação interna do Next (cabeçalho
    // rsc), áreas privadas e respostas com cookie nunca entram.
    const paginaCompartilhavel = !isPreview && request.method === "GET"
      && !request.headers.has("rsc") && !request.headers.has("next-router-prefetch")
      && !url.searchParams.has("_rsc")
      && !/^\/(?:api|admin|contract|blog\/preview|obrigado|search)(?:\/|$)/.test(url.pathname);
    if (paginaCompartilhavel) {
      const chave = new Request(`${PUBLIC_ORIGIN}${url.pathname}${url.search}`, { headers: { "x-cache-html": "1" } });
      const buscarEGuardar = async () => {
        const original = encurtarTitulo(await env.SITE_CONTAINER.getByName("site").fetch(request));
        const regra = original.headers.get("cache-control") || "";
        const tipo = original.headers.get("content-type") || "";
        if (original.status !== 200 || !tipo.includes("text/html") || !regra.includes("s-maxage") || original.headers.has("set-cookie")) return original;
        const html = await original.text();
        const copia = new Response(html, original);
        copia.headers.set("x-guardado-em", String(Date.now()));
        copia.headers.set("cache-control", "public, max-age=86400");
        await caches.default.put(chave, copia);
        return new Response(html, original);
      };
      try {
        const guardado = await caches.default.match(chave);
        if (guardado) {
          const idade = Date.now() - Number(guardado.headers.get("x-guardado-em") || 0);
          if (idade > 5 * 60 * 1000) ctx.waitUntil(buscarEGuardar().catch(() => {}));
          const resposta = new Response(guardado.body, guardado);
          resposta.headers.set("cache-control", "public, max-age=0, must-revalidate");
          resposta.headers.delete("x-guardado-em");
          return resposta;
        }
        return await buscarEGuardar();
      } catch {
        return new Response("Serviço temporariamente indisponível.", {
          status: 503, headers: { "retry-after": "30", "cache-control": "no-store" },
        });
      }
    }

    try {
      const response = encurtarTitulo(await env.SITE_CONTAINER.getByName("site").fetch(request));
      if (!isPreview) return response;
      const preview = new Response(response.body, response);
      preview.headers.set("x-robots-tag", "noindex, nofollow");
      preview.headers.set("cache-control", "private, no-store");
      return preview;
    } catch {
      return new Response("Serviço temporariamente indisponível.", {
        status: 503, headers: { "retry-after": "30", "cache-control": "no-store" },
      });
    }
  },

  async scheduled(_event, env) {
    if (env.CRON_ENABLED !== "true" || !env.CRON_SECRET) return;
    const site = env.SITE_CONTAINER.getByName("site");
    for (const { caminho, metodo } of ALVOS) {
      try {
        const response = await site.fetch(`${PUBLIC_ORIGIN}${caminho}`, {
          method: metodo,
          headers: { authorization: `Bearer ${env.CRON_SECRET}` },
          signal: AbortSignal.timeout(25_000),
        });
        await response.body?.cancel();
        if (!response.ok) console.error("Scheduled operation failed", caminho, response.status);
      } catch {
        console.error("Scheduled operation was unavailable", caminho);
      }
    }
  },
};
