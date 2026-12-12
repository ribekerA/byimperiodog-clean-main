import { CIDADES } from "@/content/cidades";
import { BRAND, FOUNDING_YEAR, PRODUCT_CONFIG, SOCIAL_PROFILE_URLS } from "@/domain/config";
import { FAIXA_PUBLICA, formatarPreco } from "@/domain/pricing";
import { REGRA_DE_ENTREGA } from "@/domain/public-truth";
import { generatedPosts } from "@/lib/_generated-posts";
import { CORES_EXIBIDAS } from "@/lib/catalog-utils";

/**
 * /llms.txt — indice do site em texto, para quem le com modelo de linguagem.
 *
 * Por que existe
 * -------------
 * Índice complementar de conteúdo público. Não substitui HTML, robots,
 * sitemap ou links internos, nem garante uso ou citação por mecanismos de IA.
 *
 * Formato: llms.txt (llmstxt.org) — H1 com o nome, um blockquote de resumo e
 * secoes de links, cada um com uma frase de contexto.
 *
 * Regra de conteudo
 * -----------------
 * Nada aqui e escrito a mao duas vezes. Nome, cidade, ano de fundacao, medidas
 * da raca e faixa de preco saem de src/domain/config.ts; as cores saem de
 * ALL_COLORS; a lista de artigos sai de _generated-posts. Arquivo separado que
 * repete fato de negocio pode acabar contradizendo o site. Coerência é o
 * objetivo; o efeito sobre citações externas não é garantido ou medido aqui.
 *
 * As rotas fixas abaixo foram conferidas uma a uma contra app/(public)/. Link
 * quebrado prejudica a utilidade deste índice para leitores e ferramentas.
 */
export const dynamic = "force-static";
export const revalidate = 86400;

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://byimperiodog.com.br").replace(
  /\/$/,
  ""
);

const NOME_DA_COR: Record<string, string> = {
  branco: "Branco",
  chocolate: "Chocolate",
  creme: "Creme",
  laranja: "Laranja",
  merle: "Merle (o mesclado)",
  particolor: "Particolor (o manchadinho)",
  preto: "Preto",
};

/** Uma linha de link no formato do llms.txt: `- [titulo](url): contexto`. */
function linha(titulo: string, caminho: string, contexto?: string): string {
  return contexto
    ? `- [${titulo}](${SITE_URL}${caminho}): ${contexto}`
    : `- [${titulo}](${SITE_URL}${caminho})`;
}

export async function GET() {
  // Mesmo formatador do site. O `style: "currency"` do Intl separava "R$" do
  // numero com espaco estreito sem quebra, e o llms.txt saia com um caractere
  // invisivel no meio do preco.
  const min = formatarPreco(FAIXA_PUBLICA.minCents);
  const max = formatarPreco(FAIXA_PUBLICA.maxCents);
  const { breed, specs } = PRODUCT_CONFIG;

  // Artigos do mais recente para o mais antigo — a mesma ordem da listagem de
  // /blog, para que as duas nunca se contradigam.
  const artigos = [...generatedPosts]
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    // `description` e `excerpt` saem iguais de gen-contentlayer (as duas leem
    // `description` do frontmatter), entao usar so uma delas nao perde nada.
    .map((p) => linha(p.title, p.url, p.description ?? undefined));

  const corpo = [
    `# ${BRAND.name}`,
    "",
    `> Criadora especializada em ${breed.official} (${breed.alternative}) em ${BRAND.headquarters.city}/` +
      `${BRAND.headquarters.state}, Brasil, em atividade desde ${FOUNDING_YEAR}. O site publica o ` +
      `catálogo com fotos dos filhotes, valores a partir de ${min} nos machos e ${max} nas fêmeas, no PIX, e ` +
      `artigos sobre a raça. ${REGRA_DE_ENTREGA}`,
    "",
    `O catálogo divulga ${CORES_EXIBIDAS.length} cores. A cor não muda o valor de partida.`,
    "Os valores acima são de partida; o valor de cada filhote é confirmado no atendimento.",
    "A disponibilidade atual e as condições são confirmadas pela criadora no WhatsApp oficial.",
    `Telefone e WhatsApp: ${BRAND.contact.phoneDisplay} (${BRAND.contact.phone}). E-mail: ${BRAND.contact.email}.`,
    "Vacinação e vermifugação conforme a idade, consulta veterinária, hemograma completo,",
    "pedigree e contrato conforme as condições informadas nas páginas oficiais.",
    "",
    "## Redes sociais oficiais",
    "",
    ...Object.entries(SOCIAL_PROFILE_URLS).map(([rede, url]) => `- ${rede[0].toUpperCase()}${rede.slice(1)}: ${url}`),
    "",
    "## Catálogo",
    "",
    // Uma linha só para /filhotes. Havia duas, e a segunda prometia
    // "disponibilidade", que a vitrine não mostra: quem confirma é o atendimento.
    linha("Vitrine de filhotes", "/filhotes", `fotos dos filhotes e valores a partir de ${min} nos machos e ${max} nas fêmeas, no PIX`),
    linha("Como comprar", "/comprar-spitz-anao", "passo a passo da reserva até a entrega"),
    linha("Reservar", "/reserve-seu-filhote", "formulário de reserva"),
    linha("Ninhadas", "/ninhadas", "ninhadas atuais e previstas"),
    // A galeria é de vídeo, não de foto: arquivos MP4 dos filhotes e das
    // ninhadas. Descrever como "fotos" mandava o leitor automático procurar o
    // que não está lá.
    linha("Galeria", "/galeria", "vídeos dos filhotes e das ninhadas"),
    "",
    "## Filhotes por cor",
    "",
    // CORES_EXIBIDAS, nao ALL_COLORS: o indice lista o que esta sendo
    // divulgado. As URLs de cor fora dessa lista continuam no ar e acessiveis,
    // so nao sao mais anunciadas aqui.
    // A página da cor pode existir mesmo sem uma ficha de filhote publicada.
    ...CORES_EXIBIDAS.map((cor) =>
      linha(NOME_DA_COR[cor] ?? cor, `/filhotes/cor/${cor}`, "página desta cor")
    ),
    "",
    "## Filhotes por estado",
    "",
    linha("São Paulo", "/filhotes/sao-paulo"),
    linha("Rio de Janeiro", "/filhotes/rio-de-janeiro"),
    linha("Minas Gerais", "/filhotes/minas-gerais"),
    "",
    "## Filhotes por cidade",
    "",
    "Distância de estrada aproximada até o canil em Bragança Paulista.",
    "",
    ...CIDADES.map((c) => linha(`${c.nome} (${c.uf})`, `/filhotes/cidade/${c.slug}`, `cerca de ${c.km} km do canil`)),
    "",
    "## Sobre a raça",
    "",
    linha(
      breed.official,
      "/spitz-alemao",
      `altura oficial de ${specs.officialAdultHeight}, peso ${specs.officialAdultWeight}, ` +
        `expectativa de vida de ${specs.lifeExpectancy}`
    ),
    linha(breed.alternative, "/lulu-da-pomerania", "o mesmo cão, pelo nome mais usado no Brasil"),
    linha("Pomeranian", "/pomeranian", "o mesmo cão, pelo nome usado em inglês"),
    linha("Filhote de Spitz Alemão (Lulu da Pomerânia)", "/filhote-de-spitz-alemao"),
    linha("Spitz Alemão (Lulu da Pomerânia) branco", "/spitz-alemao-branco"),
    linha("Spitz Alemão (Lulu da Pomerânia) preto", "/spitz-alemao-preto"),
    linha("Spitz Alemão (Lulu da Pomerânia) baby face", "/spitz-alemao-baby-face", "o que o termo significa na prática"),
    // /temperamento, /cuidados e /alimentacao respondem 301 desde 17/11/2026;
    // as linhas abaixo já apontam para a página que ficou com cada assunto.
    // O guia "mesmo cão?" virou 301 para o post do blog no mesmo dia.
    linha("Lulu da Pomerânia ou Spitz Alemão Anão? Entenda de uma vez", "/blog/lulu-pomerania-ou-spitz-alemao"),
    linha("Cuidados básicos com o Spitz Alemão Anão (Lulu da Pomerânia)", "/guias/cuidados-basicos-spitz-alemao-anao"),
    linha("Alimentação do Spitz Alemão Anão (Lulu da Pomerânia)", "/guias/spitz-alemao-anao-alimentacao"),
    linha("Guias", "/guias", "material de apoio para tutores"),
    linha("FAQ do tutor", "/faq-do-tutor", "dúvidas frequentes respondidas"),
    "",
    "## O canil",
    "",
    linha("Sobre a By Imperio Dog", "/sobre", "história, cuidados e o que acompanha cada filhote"),
    linha("Contato", "/contato", `WhatsApp e telefone ${BRAND.contact.phoneDisplay}, e ${BRAND.contact.email}`),
    linha("Criador confiável", "/criador-spitz-confiavel", "como avaliar um canil antes de comprar"),
    linha("Canil no interior de SP", "/canil-spitz-alemao-interior-sp"),
    linha(`Lulu da Pomerânia em ${BRAND.headquarters.city}`, "/lulu-da-pomerania-braganca-paulista"),
    linha("Política editorial", "/politica-editorial", "como o conteúdo do blog é produzido e revisado"),
    linha("Política de privacidade", "/politica-de-privacidade"),
    linha("Termos de uso", "/termos-de-uso"),
    "",
    "## Blog",
    "",
    `${artigos.length} artigos sobre criação, saúde, comportamento, preços e escolha de canil.`,
    "",
    ...artigos,
    "",
    "## Índices",
    "",
    linha("Sitemap", "/sitemap.xml"),
    linha("Sitemap do blog", "/sitemaps/posts.xml"),
    linha("Sitemap de imagens", "/sitemaps/images.xml"),
    linha("Sitemap de vídeos", "/sitemaps/videos.xml"),
    linha("robots.txt", "/robots.txt"),
    "",
  ].join("\n");

  return new Response(corpo, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
