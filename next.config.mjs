const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://analytics.tiktok.com https://static.hotjar.com https://www.clarity.ms https://s.pinimg.com https://static.cloudflareinsights.com https://www.googleadservices.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://*.supabase.co https://images.unsplash.com https://placehold.co https://dummyimage.com https://www.google.com https://www.facebook.com https://*.google-analytics.com https://*.googletagmanager.com https://analytics.tiktok.com https://*.pinimg.com https://*.clarity.ms https://*.hotjar.com https://pagead2.googlesyndication.com https://www.googleadservices.com https://googleads.g.doubleclick.net",
  "media-src 'self' blob: https://*.supabase.co",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.google.com https://www.facebook.com https://connect.facebook.net https://analytics.tiktok.com https://*.hotjar.com wss://*.hotjar.com https://*.clarity.ms https://*.pinimg.com https://cloudflareinsights.com https://pagead2.googlesyndication.com https://www.googleadservices.com https://googleads.g.doubleclick.net",
  "frame-src 'none'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Por padrão continua sendo `.next` — a Netlify e o `npm run dev` não mudam.
  // O override existe para o caso de rodar `next build` com um `next dev` ativo
  // na mesma pasta: os dois disputam `.next/trace`, o build morre com
  // "EPERM: operation not permitted" ou simplesmente trava depois de
  // "Creating an optimized production build". Com NEXT_DIST_DIR=.next-build dá
  // para validar o build sem derrubar o servidor de desenvolvimento.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: process.env.NEXT_STANDALONE_BUILD === "1" ? "standalone" : undefined,
  // Há outro package-lock.json acima deste repositório. Mantém o tracing do
  // servidor preso ao projeto certo e evita que o Next infira C:\\Users\\byimp.
  outputFileTracingRoot: process.cwd(),
  // O Next 16 gera AGENTS.md/CLAUDE.md automaticamente no primeiro `next dev`.
  // As regras do repositorio sao mantidas fora desse mecanismo gerado.
  agentRules: false,
  // next-mdx-remote@6 ainda precisa ser transpilado explicitamente pelo
  // Turbopack. O conteúdo continua compilado no servidor e a lista estática
  // continua vindo de src/lib/_generated-posts.ts.
  transpilePackages: ["next-mdx-remote"],
  // ============================================================================
  // PERFORMANCE: Bundle optimization & code splitting
  // ============================================================================
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  typedRoutes: false,

  experimental: {
    optimizePackageImports: ["lucide-react", "@radix-ui/react-dialog"],
  },

  // ============================================================================
  // PERFORMANCE: Images optimization (AVIF/WebP automático)
  // ============================================================================
  images: {
    formats: ["image/avif", "image/webp"],
    // A partir do Next 16 so passa pelo otimizador o `quality` declarado
    // aqui. 75 e o padrao usado por todas as fotos do site; 45 existe para
    // um caso unico -- o poster do hero, que fica atras de um gradiente
    // preto de 52% a 92% e some assim que o video carrega.
    qualities: [45, 75],
    // Cada largura desta lista vira uma transformacao cobrada, e ainda
    // multiplicada pelos dois formatos acima. Eram 7 + 10 = 17 larguras, ou ate
    // 34 variantes por foto. A escada abaixo tem 5 + 4 = 9.
    //
    // Tirar uma largura nao quebra nada: o Next passa a servir a proxima maior.
    // 414 saiu porque fica a 15% de 360; 1536 saiu porque nenhum container do
    // site passa de 1280. 360 fica, que e o celular pequeno -- e de onde vem
    // 90% do trafego.
    deviceSizes: [360, 640, 768, 1024, 1280],
    // Usadas so quando o `sizes` do componente pede menos de 640px (avatares,
    // miniaturas). Dez degraus para esse intervalo era granularidade que
    // ninguem enxerga e transformacao que todo mundo paga.
    imageSizes: [32, 64, 128, 256],
    minimumCacheTTL: 31536000, // 1 ano
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "dummyimage.com" },
    ],
  },

  // /web-stories nunca teve página de índice (só /web-stories/[slug]) e o
  // Search Console listava o endereço como 404. Leva para a galeria, que é o
  // conteúdo visual equivalente. As stories individuais seguem como estão.
  async redirects() {
    return [{ source: "/web-stories", destination: "/galeria", permanent: true }];
  },

  // ============================================================================
  // PERFORMANCE: Headers (Cache-Control para assets estáticos + Segurança)
  // ============================================================================
  async headers() {
    return [
      // Headers para /admin/* - Bloqueio de indexação e segurança
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate, private" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // Headers para /api/admin/* - Bloqueio de indexação e segurança
      {
        source: "/api/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate, private" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // Headers globais
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Origin-Agent-Cluster", value: "?1" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()" },
        ],
      },
      // Depois dos globais: URLs de contrato contêm credenciais de acesso.
      ...["/contract/:path*", "/api/contract"].map((source) => ({
        source,
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
        ],
      })),
      // Fontes e icones sao imutaveis de fato: quando mudam, mudam de arquivo.
      {
        source: "/:all*(svg|ico|woff|woff2)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Fotos ficam de fora do `immutable` porque podem ser substituidas no
      // mesmo caminho. Mesmo valor do netlify.toml, que e quem manda de verdade
      // em public/images -- antes os dois diziam coisas diferentes.
      {
        source: "/:all*(jpg|jpeg|png|webp|avif|gif)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },

};

export default nextConfig;
