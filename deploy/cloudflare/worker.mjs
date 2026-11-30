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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isPreview = url.hostname === PREVIEW_HOST;
    const isWww = url.hostname === "www.byimperiodog.com.br";
    if (!isPreview && !isWww && url.origin !== PUBLIC_ORIGIN) return new Response(null, { status: 404 });
    if (isWww) return Response.redirect(`${PUBLIC_ORIGIN}${url.pathname}${url.search}`, 301);

    if (isPreview && url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
    }
    if (request.method === "GET" || request.method === "HEAD") {
      const redirect = legacyRedirects.find(({ pattern }) => pattern.test(url.pathname));
      if (redirect) return Response.redirect(new URL(`${redirect.to}${url.search}`, url), 301);
    }

    try {
      const response = await env.SITE_CONTAINER.getByName("site").fetch(request);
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
