import { BRAND } from '../../domain/config';
import { editorialImage } from '../editorial-image';
import { resolveRobots } from '../seo';

import { rotuloDaCategoria } from './categories';
import type { TocItem } from './mdx/toc';
import { parseSources, sourcesToCitation } from './sources';

interface BasePost {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  cover_url?: string | null;
  cover_alt?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  category?: string | null;
  tags?: string[] | null;
  reading_time?: number | null;
  lang?: string | null;
}

interface AuthorLike {
  name: string;
  slug?: string;
  avatar_url?: string | null;
  /** Apresentação curta; só os autores de lib/blog/autores.ts trazem. */
  description?: string;
  /** Pessoa da própria empresa: sai ligada ao nó único do negócio. */
  daEquipe?: boolean;
}

export function deriveExcerpt(post: Pick<BasePost, 'excerpt' | 'subtitle'> & { content_mdx?: string | null }): string | undefined {
  if (post.excerpt) return clampExcerpt(post.excerpt);
  if (post.subtitle) return clampExcerpt(post.subtitle);
  if (!post.content_mdx) return undefined;
  const raw = stripMarkdown(post.content_mdx);
  if (!raw) return undefined;
  const firstSentence = raw.split(/(?<=[.!?])\s+/)[0] || raw;
  let candidate = firstSentence.length < 60 ? raw.slice(0, 220) : firstSentence;
  if (candidate.length > 220) candidate = candidate.slice(0, 217).trimEnd() + '…';
  if (candidate.length < 40) return undefined;
  return candidate;
}

function clampExcerpt(text: string): string {
  let t = text.trim();
  if (t.length > 220) t = t.slice(0, 217).trimEnd() + '…';
  return t;
}

function stripMarkdown(src: string): string {
  return src
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]\(([^)]+)\)/g, ' ') // remove links (texto âncora já misturado)
    .replace(/[#>*_~`>-]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Sobrou de quando o artigo emitia FAQPage. O schema saiu em 26/08/2026
// (rich result encerrado pelo Google em 07/05/2026); a funcao ficou porque
// nao ha outro consumidor previsto e reescrever o parser depois custaria mais
// do que mante-lo. Nenhuma pagina a chama hoje.
function _extractFaqFromMdx(mdx: string): { q: string; a: string }[] {
  if (!mdx) return [];
  const results: { q: string; a: string }[] = [];

  // Padrão 1: ### Pergunta? \n\n Resposta
  const qPattern = /###\s+([^#\n]{10,120}\?)\s*\n+([\s\S]{20,600}?)(?=\n#{1,3}\s|\n---|\n\*\*\*|$)/g;
  let m: RegExpExecArray | null;
  while ((m = qPattern.exec(mdx)) !== null && results.length < 10) {
    const q = m[1].trim();
    const a = stripMarkdown(m[2]).slice(0, 320).trim();
    if (q && a.length >= 20) results.push({ q, a });
  }

  // Padrão 2: **Pergunta?** \n Resposta (inline bold Q&A)
  if (results.length === 0) {
    const boldQ = /\*\*([^*]{10,120}\?)\*\*\s*\n+([\s\S]{20,400}?)(?=\n\*\*[^*]+\?|$)/g;
    while ((boldQ.exec(mdx)) !== null && results.length < 8) {
      const mm = boldQ.exec(mdx);
      if (!mm) break;
      const q = mm[1].trim();
      const a = stripMarkdown(mm[2]).slice(0, 320).trim();
      if (q && a.length >= 20) results.push({ q, a });
    }
  }

  return results;
}

interface BuildMetadataOptions { baseUrl?: string }

export function buildBlogMetadata(post: BasePost & { content_mdx?: string | null }, opts: BuildMetadataOptions = {}) {
  const site = (opts.baseUrl || process.env.NEXT_PUBLIC_SITE_URL || 'https://byimperiodog.com.br').replace(/\/$/, '');
  const canonical = `${site}/blog/${encodeURIComponent(post.slug)}`;
  const description = post.seo_description || deriveExcerpt(post) || undefined;
  const title = post.seo_title || post.title;
  // Mesma capa real no artigo e na metadata; sem substituir foto por fallback genérico.
  const image = editorialImage(post.cover_url, post.cover_alt || title, canonical);
  return {
    title,
    description,
    alternates: { canonical },
    robots: resolveRobots(),
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonical,
      // Mesmas datas do JSON-LD (datePublished/dateModified), em article:*:
      // o Discover e as redes leem a data daqui também.
      publishedTime: post.published_at || post.created_at || undefined,
      modifiedTime: post.updated_at || post.published_at || undefined,
      images: image ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt }] : []
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image.url] : []
    }
  };
}

interface JsonLdExtras { toc?: TocItem[] }

export function buildArticleJsonLd(post: BasePost & { content_mdx?: string | null; sources?: string[] | null }, author: AuthorLike | null, extras: JsonLdExtras = {}) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://byimperiodog.com.br').replace(/\/$/, '');
  const url = `${site}/blog/${post.slug}`;
  const image = editorialImage(post.cover_url, post.cover_alt || post.title, url);
  const description = post.seo_description || deriveExcerpt(post) || undefined;
  // Extrai os primeiros ~500 chars do conteúdo como articleBody para rich snippets
  const articleBody = post.content_mdx
    ? stripMarkdown(post.content_mdx).slice(0, 500).trim() || undefined
    : undefined;

  const article: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    // `@id` estável: a página emitia duas entidades de artigo para a mesma URL
    // (este Article e um BlogPosting montado em lib/schema.ts). Ficou só esta.
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url, url, primaryImageOfPage: image?.schema },
    headline: post.title,
    description,
    articleBody,
    image: image ? [image.schema] : undefined,
    // A marca não é pessoa: sem autor cadastrado, quem assina é a empresa, com o
    // mesmo @id, tipo e nome do nó único de structured-data.ts, para que os dois
    // se fundam em vez de gerar aviso de campo divergente. O nome é escrito aqui
    // também porque só o @id deixava o artigo sem autor legível para quem lê o nó.
    author: author
      ? {
          '@type': 'Person',
          name: author.name,
          ...(author.description ? { description: author.description } : {}),
          ...(author.daEquipe ? { worksFor: { '@id': `${site}/#business` } } : {}),
        }
      : { '@type': 'LocalBusiness', '@id': `${site}/#business`, name: BRAND.name, url: site },
    datePublished: post.published_at || post.created_at || undefined,
    dateModified: post.updated_at || post.published_at || undefined,
    publisher: { '@id': `${site}/#business` },
    articleSection: rotuloDaCategoria(post.category) ?? undefined,
    keywords: post.tags && post.tags.length ? post.tags.join(', ') : undefined,
    inLanguage: post.lang || 'pt-BR',
    wordCount: post.content_mdx ? post.content_mdx.split(/\s+/).filter(Boolean).length : undefined,
    // Mesmas fontes que o leitor vê no bloco "Fontes" no fim do artigo. Sai
    // `undefined` quando o artigo não declara nenhuma — nunca uma lista vazia,
    // que afirmaria "consultei nada" em vez de não afirmar nada.
    citation: sourcesToCitation(parseSources(post.sources)),
  };

  if (extras.toc && extras.toc.length > 2) {
    article['articleBody'] = undefined; // evitar corpo gigante aqui
    article['about'] = extras.toc.map(i => ({ '@type': 'Thing', name: i.value }));
  }

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    // A trilha visível na página começa em "Início". O BreadcrumbList tem que
    // repetir a trilha visível, senão o Google descarta o rich result.
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${site}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${site}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: url }
    ]
  };

  // O bloco FAQPage saiu daqui em 26/08/2026: o Google encerrou o rich
  // result de FAQ em 07/05/2026. O artigo continua descrito por Article +
  // BreadcrumbList, e as perguntas seguem no corpo do texto.
  return { article, breadcrumb };
}
