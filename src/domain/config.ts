/**
 * @module domain/config
 * @description Configurações e constantes de negócio centralizadas
 */
import { FAIXA_PUBLICA } from "@/domain/pricing";

/**
 * Ano de início da criação — FONTE ÚNICA.
 *
 * Todo texto do site que fale em "desde X", "X anos de experiência" ou no
 * copyright do rodapé deve derivar daqui. Não escrever o número na mão.
 */
export const FOUNDING_YEAR = 2013;

/**
 * Ano usado em todo texto "cria/especialista em Spitz/Lulu desde X".
 * 11/12/2026: a responsável pediu um ano só, 2013, sem citar 2015.
 * Fica igual ao FOUNDING_YEAR; o nome continua para não mexer nos imports.
 */
export const SPITZ_DESDE = FOUNDING_YEAR;

/**
 * Identidade pública confirmada no Perfil da Empresa do Google.
 *
 * `GOOGLE_BUSINESS_PROFILE_URL` usa o Knowledge Graph id exibido pelo próprio
 * Google. Diferente de uma busca por cidade, ele sempre resolve para esta
 * empresa. `GOOGLE_REVIEW_URL` foi copiado de "Solicitar avaliações" no perfil
 * administrado — não é uma URL montada ou inferida pelo site.
 *
 * Para o VISITANTE, o kgmid abre uma página de pesquisa do Google, e não as
 * avaliações. Por isso os links visíveis usam os dois destinos abaixo, e o
 * kgmid fica só no `sameAs` dos dados estruturados:
 *
 * - `GOOGLE_REVIEWS_URL` abre direto a lista de avaliações do perfil. O
 *   `placeid` é o que o próprio Google devolve ao seguir `GOOGLE_REVIEW_URL`.
 * - `GOOGLE_MAPS_PROFILE_URL` abre direto o perfil da empresa no Google Maps.
 *   O `cid` é o mesmo identificador contido em `GOOGLE_REVIEW_URL`.
 */
export const GOOGLE_BUSINESS_PROFILE_URL =
  "https://www.google.com/search?kgmid=/g/11gpnjwc18";
export const GOOGLE_REVIEW_URL = "https://g.page/r/CT2ftXTDDxpAEAI/review";
export const GOOGLE_REVIEWS_URL =
  "https://search.google.com/local/reviews?placeid=ChIJFwqx2DTLzpQRPZ-1dMMPGkA";
export const GOOGLE_MAPS_PROFILE_URL =
  "https://www.google.com/maps?cid=4619021699972964157";

// YouTube confirmado em 10/11/2026. TikTok, Facebook e Pinterest foram
// confirmados pela responsável em 17/11/2026.
export const SOCIAL_PROFILE_URLS = {
  instagram: "https://www.instagram.com/byimperiodog",
  tiktok: "https://www.tiktok.com/@byimperiodogs",
  youtube: "https://youtube.com/@byimperiodog",
  facebook: "https://www.facebook.com/byimperiodog",
  pinterest: "https://www.pinterest.com/byimperiodog",
  // Kwai, Threads e Blogger conferidos no ar em 11/12/2026.
  kwai: "https://www.kwai.com/@byimperiodog",
  threads: "https://www.threads.net/@byimperiodog",
  // O antigo byimperiodog.blogspot.com mostra "Alerta de conteúdo sensível"
  // e é de outra conta; este é o blog da conta atual, sem aviso.
  blogger: "https://byimperiodog-guia.blogspot.com/",
  google: GOOGLE_MAPS_PROFILE_URL,
  // X, VSCO, Flickr e Tumblr conferidos no ar em 11/12/2026.
  x: "https://x.com/byimperiodog",
  vsco: "https://vsco.co/byimperiodog/gallery",
  flickr: "https://www.flickr.com/people/byimperiodog",
  tumblr: "https://www.tumblr.com/byimperiodog",
  // Canal do WhatsApp enviado pela responsável; Bilibili e SnackVideo
  // conferidos no ar em 11/12/2026.
  whatsappCanal: "https://whatsapp.com/channel/0029VbDz0nzEquiQtJHrOC2Q",
  bilibili: "https://space.bilibili.com/3747550400089938",
  snackvideo: "https://www.snackvideo.com/@byimperiodog",
} as const;

/**
 * Não existe constante de "famílias atendidas" — e não deve passar a existir.
 *
 * O site publicava "180+ famílias atendidas" em vinte arquivos. O número nasceu
 * do aggregateRating fixo no código (nota 5.0, reviewCount 180) que uma rodada
 * anterior removeu por ser avaliação inventada: o campo saiu, o 180 ficou com
 * outro rótulo. Nenhuma planilha, CRM ou plataforma pública sustenta o valor.
 *
 * Prova social do canil hoje é o que se verifica: o ano de fundação daqui de
 * cima, o pedigree, o contrato de compra e venda, a consulta veterinária, o
 * hemograma e as fotos das famílias que autorizaram a publicação. Se um dia houver contagem real e
 * auditável, ela entra aqui — como dado, com fonte, e não escrita à mão em
 * cada componente.
 */

/** Anos completos de criação, calculados a partir de {@link FOUNDING_YEAR}. */
export function yearsOfExperience(now: Date = new Date()): number {
  return Math.max(0, now.getFullYear() - FOUNDING_YEAR);
}

/**
 * Informações da marca By Imperio Dog
 */
export const BRAND = {
  name: "By Imperio Dog",
  // Nome completo pedido em 17/11/2026 para schema, título, manifest e rodapé.
  // `name` segue curto nas frases ("Sobre a By Imperio Dog") e no sufixo dos
  // títulos, que passaria de 60 caracteres com o nome longo.
  fullName: "By Imperio Dog - Canil Spitz Alemão Anão Lulu da Pomerânia",
  // Razão social confirmada pelo usuário em 17/11/2026; o contrato usa a mesma, em maiúsculas.
  legalName: "By Imperio Dog",
  slogan: "Criadora especializada em Spitz Alemão Anão (Lulu da Pomerânia)",

  // Localização sede
  headquarters: {
    city: "Bragança Paulista",
    state: "SP",
    country: "BR",
  },

  // Contato
  contact: {
    phone: "+55 11 96863-3239",
    whatsapp: "+55 11 96863-3239",
    // Forma unica de exibir o numero na pagina, pedida em 17/11/2026.
    phoneDisplay: "(11) 96863-3239",
    email: "byimperiodog@gmail.com",
  },

  // Registro do canil na CBKC, informado pelo usuário em 17/11/2026. Aparece no
  // rodapé, em /sobre e no JSON-LD (identifier). Não trocar sem ele confirmar.
  registroCbkc: "980/15",

  // URLs
  urls: {
    site: "https://byimperiodog.com.br",
    whatsappLink: "https://wa.me/5511968633239",
    googleBusinessProfile: GOOGLE_BUSINESS_PROFILE_URL,
    googleReview: GOOGLE_REVIEW_URL,
    googleReviews: GOOGLE_REVIEWS_URL,
    googleMapsProfile: GOOGLE_MAPS_PROFILE_URL,
  },

  /**
   * Fatos compartilhados pelos emissores de dados estruturados.
   *
   * `sameAs` inclui apenas perfil confirmado pelo canal publico vigente. As
   * demais redes devem voltar somente depois da confirmacao das URLs oficiais.
   */
  schema: {
    alternateNames: ["Canil By Imperio Dog", "Imperio Dog"],
    description:
      `By Imperio Dog, em Bragança Paulista, SP, especializada em Spitz Alemão Anão (Lulu da Pomerânia) desde ${SPITZ_DESDE}. Filhotes vacinados e vermifugados, com consulta veterinária, hemograma completo e pedigree.`,
    knowsAbout: [
      "Spitz Alemão Anão",
      "Lulu da Pomerânia",
      "Pomeranian",
      "Lulu da Pomerânia manchadinho (particolor)",
      "Lulu da Pomerânia mesclado (merle)",
      "Lulu da Pomerânia branco, creme, laranja, preto e chocolate",
      "socialização de filhotes",
    ],
    sameAs: [
      SOCIAL_PROFILE_URLS.instagram,
      // Os dois apontam para o mesmo Perfil da Empresa: o primeiro e o
      // identificador da entidade no Google, o segundo e a ficha no Maps.
      GOOGLE_BUSINESS_PROFILE_URL,
      GOOGLE_MAPS_PROFILE_URL,
      SOCIAL_PROFILE_URLS.youtube,
      SOCIAL_PROFILE_URLS.tiktok,
      SOCIAL_PROFILE_URLS.facebook,
      SOCIAL_PROFILE_URLS.pinterest,
      SOCIAL_PROFILE_URLS.kwai,
      SOCIAL_PROFILE_URLS.threads,
      SOCIAL_PROFILE_URLS.blogger,
      SOCIAL_PROFILE_URLS.x,
      SOCIAL_PROFILE_URLS.vsco,
      SOCIAL_PROFILE_URLS.flickr,
      SOCIAL_PROFILE_URLS.tumblr,
      SOCIAL_PROFILE_URLS.whatsappCanal,
      SOCIAL_PROFILE_URLS.bilibili,
      SOCIAL_PROFILE_URLS.snackvideo,
    ],
  },
} as const;

/**
 * Configurações de produto (Spitz Alemão)
 */
export const PRODUCT_CONFIG = {
  breed: {
    official: "Spitz Alemão Anão",
    alternative: "Lulu da Pomerânia",
  },

  // Padrão oficial FCI nº 97 para Zwergspitz/Pomeranian.
  specs: {
    officialAdultHeight: "21 cm ± 3 cm",
    officialAdultWeight: "proporcional ao tamanho",
    lifeExpectancy: "12-16 anos",
    temperament: ["Alegre", "Inteligente", "Sociável", "Protetor", "Ativo"],
  },

  // Faixas de preço (em centavos).
  //
  // Derivadas de domain/pricing, não escritas na mão: estes três números são
  // consequência aritmética da tabela comercial, e mantê-los soltos aqui já
  // fez o /llms.txt anunciar uma faixa que a tabela do site não praticava.
  pricing: {
    minPriceCents: FAIXA_PUBLICA.minCents,
    maxPriceCents: FAIXA_PUBLICA.maxCents,
    averagePriceCents: FAIXA_PUBLICA.mediaCents,
  },
} as const;
