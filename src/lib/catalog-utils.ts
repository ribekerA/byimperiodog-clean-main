import { puppiesPublicados as publicados, staticPuppies } from "@/content/puppies-static";
import { CORES_DIVULGADAS, RESPOSTA_PRETO, RESPOSTA_MACHO_VS_FEMEA, respostaPrecoCor } from "@/domain/pricing";

export type CatalogItem = (typeof staticPuppies)[number];

// ALL_COLORS carrega o wolf-sable de propósito: é daqui que saem os
// `generateStaticParams` de /filhotes/cor/[cor] e as entradas do sitemap. Tirar
// o wolf-sable desta lista faria uma URL indexada devolver 404, que é
// exatamente o que não se faz sem decisão de quem responde pelo SEO.
//
// O particolor entrou pelo outro lado: ele é divulgado, então CORES_EXIBIDAS já
// o coloca no seletor de cores. Sem a entrada aqui, esse link levaria a uma rota
// que generateStaticParams não gera — link novo apontando para 404. O mesmo vale
// para chocolate e merle, que entraram na divulgação em 06/11/2026.
export const ALL_COLORS = [
  "branco",
  "chocolate",
  "creme",
  "laranja",
  "merle",
  "particolor",
  "preto",
  "wolf-sable",
] as const;
export type PuppyColor = (typeof ALL_COLORS)[number];

/**
 * Cores que a comunicação divulga hoje — menus, filtros e vitrines.
 *
 * O Cinza-Lobo saiu desta lista, não de {@link ALL_COLORS}: a página continua
 * no ar, ela é que deixou de ser oferecida.
 */
export const CORES_EXIBIDAS: readonly string[] = CORES_DIVULGADAS;

export const ALL_SEXES = ["femea", "macho"] as const;
export type PuppySex = (typeof ALL_SEXES)[number];

// Map URL slug ↔ domain value
export const SEX_URL_TO_DOMAIN: Record<string, string> = { femea: "female", macho: "male" };
export const SEX_DOMAIN_TO_URL: Record<string, string> = { female: "femea", male: "macho" };

// Reexportado para quem já importa deste módulo. A lista nasce ao lado dos
// dados, em content/puppies-static.
export { puppiesPublicados } from "@/content/puppies-static";

export function getPuppyBySlug(slug: string): CatalogItem | undefined {
  return staticPuppies.find((p) => p.slug === slug);
}

export function getPuppiesByColor(color: string): CatalogItem[] {
  // Vitrine de cor mostra apenas filhotes divulgados. A URL do Cinza-Lobo
  // segue respondendo com o texto da cor; o que ela deixa de ter e a oferta.
  const puppies = publicados.filter((p) => p.color === color);

  // As duas fêmeas laranja têm o mesmo preço. Sem um desempate explícito, a
  // ficha antiga (laço vermelho) aparecia antes mesmo quando a capa que trouxe
  // o visitante até esta página era a fêmea de laço rosa.
  if (color === "laranja") {
    const pinkBowSlug = "spitz-alemao-anao-laranja-femea-laco-rosa";
    return puppies.sort((a, b) => Number(b.slug === pinkBowSlug) - Number(a.slug === pinkBowSlug));
  }

  return puppies;
}

export function getPuppiesBySex(urlSex: string): CatalogItem[] {
  const domain = SEX_URL_TO_DOMAIN[urlSex] ?? urlSex;
  // Página de sexo é vitrine genérica, não a URL de uma cor: filtra pelo que
  // está divulgado.
  return publicados.filter(
    (p) => p.sex === domain || (p as any).gender === domain,
  );
}

export function getFirstImage(puppy: CatalogItem): string | undefined {
  return puppy.images.find((img) => !img.endsWith(".mp4"));
}

// Reexporta o formatador de domain/pricing em vez de manter um segundo. O
// `style: "currency"` do Intl separa "R$" do número com espaço estreito sem
// quebra, invisível na revisão e diferente do "R$ 8.500" escrito nos textos.
export { formatarPreco as formatPrice } from "@/domain/pricing";

// ─── SEO content per color ───────────────────────────────────────────────────

export type ColorSeo = {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  characteristics: string[];
  faqs: { question: string; answer: string }[];
};

export const COLOR_SEO: Record<string, ColorSeo> = {
  branco: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Branco — Filhotes",
    metaDescription:
      "Conheça o Spitz Alemão Anão (Lulu da Pomerânia) Branco, entenda a diferença visual para o creme claro e veja fotos reais da cor na vitrine da By Imperio Dog.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Branco",
    intro:
      "O Spitz Branco tem pelagem de aparência branca e uniforme. Já o creme claro apresenta um tom mais quente, que pode lembrar marfim ou champanhe. Luz, câmera e fase da pelagem podem alterar a percepção da cor; por isso a comparação deve ser feita com imagens atuais e em luz natural.",
    characteristics: [
      "Pelagem de aparência branca e uniforme",
      "Tom visualmente mais neutro que o creme claro",
      "Fotos e vídeos em luz natural ajudam a comparar as tonalidades",
      "A cor da pelagem não determina comportamento, inteligência ou saúde",
      "Valor individual conforme o filhote e a oferta atual",
    ],
    faqs: [
      {
        question: "Qual é a diferença entre Spitz Branco e Spitz Creme claro?",
        answer:
          "O branco tem aparência visualmente neutra, enquanto o creme claro apresenta um fundo mais quente, próximo de marfim ou champanhe. Iluminação e câmera podem aproximar as duas tonalidades nas fotos, então vale comparar vídeos atuais em luz natural.",
      },
      {
        question: "Qual o preço do Spitz Alemão Anão (Lulu da Pomerânia) Branco?",
        answer:
          respostaPrecoCor("branco"),
      },
      {
        question: "A cor branca muda o temperamento ou a saúde do Spitz?",
        answer:
          "Não. A cor é uma característica estética e, isoladamente, não define temperamento, inteligência ou saúde. O comportamento varia conforme genética, socialização, ambiente e características individuais de cada cão.",
      },
      {
        question: "Como sei quais filhotes brancos existem hoje?",
        answer:
          "As fotos desta página são a vitrine da cor branca: elas continuam publicadas depois que cada filhote encontra a família dele, para servir de referência visual de pelagem e de sexo. As opções atuais são confirmadas no atendimento pelo WhatsApp.",
      },
    ],
  },
  creme: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Creme — Filhotes",
    metaDescription:
      "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) Creme em Bragança Paulista, SP. Registro oficial, consulta veterinária, hemograma completo e contrato.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Creme",
    intro:
      "O Spitz Creme tem pelagem sedosa cor de marfim, combinada com olhos escuros expressivos. O preço é definido individualmente, sem uma ordem fixa entre cores. Consulte as opções atuais pelo WhatsApp.",
    characteristics: [
      "Pelagem densa cor creme/marfim uniforme sem manchas",
      "Olhos escuros expressivos e focinho amendoado",
      "Temperamento típico da raça — a cor não altera o comportamento",
      "Tamanho dentro do padrão FCI nº 97 (21 cm ± 3 cm na cernelha)",
      "O tom creme só se define depois das 6 a 8 semanas de vida",
    ],
    faqs: [
      {
        question: "Qual o preço de um Spitz Alemão Anão (Lulu da Pomerânia) Creme?",
        answer:
          respostaPrecoCor("creme"),
      },
      {
        question: "O Spitz Creme é sempre mais caro que o laranja?",
        answer:
          respostaPrecoCor("creme") + " Compare as fichas individuais; o preço não comprova qualidade ou saúde.",
      },
      {
        question: "O Spitz Creme perde muito pelo?",
        answer:
          "Sim. O Spitz tem dupla camada de pelo e troca sazonal intensa. Escovação duas vezes por semana e banho mensal mantêm a pelagem saudável. A criadora orienta o protocolo completo.",
      },
      {
        question: "Como aviso que procuro um Spitz Creme?",
        answer:
          "Fale com a equipe pelo WhatsApp contando a cor e o sexo que você procura. Não há fila nem posição reservada pelo site: o que existe no atendimento é confirmado direto com você.",
      },
    ],
  },
  laranja: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Laranja — Filhotes",
    metaDescription:
      "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) Laranja em Bragança Paulista, SP. Registro oficial, consulta veterinária, hemograma completo e contrato.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Laranja",
    intro:
      "O Spitz Laranja é a cor mais icônica e reconhecida da raça no mundo. Sua pelagem vibrante está dentro do padrão FCI. Ideal para famílias que amam um cão com personalidade marcante e presença visual.",
    characteristics: [
      "Pelagem laranja uniforme e densa dentro do padrão FCI",
      "Temperamento típico da raça — a cor não altera o comportamento",
      "Adapta-se muito bem a apartamentos e casas com quintal",
      "A tonalidade vai do dourado ao alaranjado intenso",
      "Excelente para famílias com crianças e outros animais",
    ],
    faqs: [
      {
        question: "Qual o preço do Spitz Alemão Anão (Lulu da Pomerânia) Laranja?",
        answer:
          respostaPrecoCor("laranja"),
      },
      {
        question: "Spitz Laranja é dócil com crianças?",
        answer:
          "Sim. O Spitz Alemão Anão (Lulu da Pomerânia) tem temperamento equilibrado e afetivo, e a cor não muda isso. Com socialização em ambiente familiar e orientação de ambientação — como a praticada na By Imperio Dog — convive bem com crianças de qualquer idade.",
      },
      {
        question: "Spitz Laranja é diferente de Lulu da Pomerânia?",
        answer:
          "São o mesmo cão. No Brasil o nome popular é Lulu da Pomerânia, mas a nomenclatura oficial da FCI é Spitz Alemão Anão. O padrão racial, saúde e características são idênticos.",
      },
      {
        question: "Com que frequência devo dar banho no Spitz Laranja?",
        answer:
          "O ideal é a cada 30 dias com escovação semanal para evitar nós. Em épocas de troca de pelo, a escovação pode ser aumentada para três vezes por semana.",
      },
    ],
  },
  particolor: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Particolor — Filhotes",
    metaDescription:
      "Lulu da Pomerânia manchadinho (Spitz Alemão Anão Particolor) em Bragança Paulista, SP. Pelagem branca com manchas definidas. Consulte opções e valores.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Particolor",
    intro:
      `O Particolor é o Spitz Alemão Anão — o Lulu da Pomerânia — de pelagem branca com manchas bem definidas de outra cor, distribuídas pela cabeça, orelhas e dorso. É o Lulu que muita gente chama de manchadinho, malhado ou bicolor. Conheça nesta página o Macho Particolor Chocolate e sua galeria com 8 fotos reais. O valor depende de cada filhote e da oferta atual; consulte as opções no atendimento.`,
    characteristics: [
      "Base branca com manchas definidas de outra cor — o desenho é único em cada filhote",
      "Coloração reconhecida pelo padrão FCI nº 97 da raça",
      "Temperamento típico da raça — a cor não altera o comportamento",
      "Tamanho dentro do padrão FCI nº 97 (21 cm ± 3 cm na cernelha (altura))",
      "Valor individual, sem preço mínimo obrigatório pela cor",
    ],
    faqs: [
      {
        question: "Qual o preço do Spitz Alemão Anão (Lulu da Pomerânia) Particolor?",
        answer:
          respostaPrecoCor("particolor"),
      },
      {
        question: "O que é um Spitz Particolor?",
        answer:
          "Particolor descreve a pelagem de base branca com manchas de outra cor bem delimitadas, e não uma mistura gradual de tons. O desenho das manchas muda de filhote para filhote — dois particolores da mesma ninhada nunca têm a mesma distribuição.",
      },
      {
        question: "Lulu da Pomerânia manchadinho é o mesmo que Particolor?",
        answer:
          "Sim. Manchadinho, malhado e bicolor são os nomes populares do Particolor: a pelagem de base branca com manchas de outra cor bem definidas. O nome oficial da cor no padrão da raça é particolor.",
      },
      {
        question: "O Particolor é aceito pelo padrão da raça?",
        answer:
          "Sim. O particolor consta entre as colorações previstas no padrão FCI nº 97 do Spitz Alemão (Lulu da Pomerânia). O que o padrão pede é que as manchas sejam bem distribuídas sobre a base branca.",
      },
      {
        question: "As manchas do Particolor mudam com o tempo?",
        answer:
          "O desenho das manchas se mantém, mas a intensidade da cor dentro delas pode clarear ou escurecer até a pelagem adulta se firmar, entre 6 e 12 meses. É o mesmo comportamento das demais cores da raça.",
      },
    ],
  },
  preto: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Preto — Filhotes",
    metaDescription:
      "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) Preto em Bragança Paulista, SP. Registro oficial, consulta veterinária, hemograma completo e contrato.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Preto",
    intro:
      "O Spitz Preto tem pelagem preta brilhante, estrutura compacta e expressão marcante. No padrão da raça o preto é uma cor sólida: pelo, subpelo e pele escuros, sem manchas brancas. Consulte as opções atuais pelo WhatsApp.",
    characteristics: [
      "Pelagem preta brilhante uniforme sem manchas ou degradê",
      "Expressão marcante com contraste visual único",
      "Pelo, subpelo e pele escuros, sem manchas brancas",
      "Preço individual conforme a oferta atual",
      "Temperamento típico da raça — a cor não altera o comportamento",
    ],
    faqs: [
      {
        question: "Qual o preço do Spitz Alemão Anão (Lulu da Pomerânia) Preto?",
        answer: RESPOSTA_PRETO,
      },
      {
        question: "O que o padrão exige da pelagem preta?",
        answer:
          "O preto do padrão é sólido e uniforme: pelo de cobertura, subpelo e pele escuros, sem manchas brancas e sem tons esmaecidos. Marcações ou irregularidades de tom são critério de julgamento em exposição — não dizem nada sobre a saúde nem sobre o temperamento do cão.",
      },
      {
        question: "Existe lista de espera para Spitz Preto?",
        answer:
          "Conte para a equipe pelo WhatsApp que você procura um Spitz preto, com o sexo de preferência. Não há fila nem posição reservada pelo site: o que existe no atendimento é confirmado direto com você.",
      },
      {
        question: "Spitz Preto fica com a pelagem opaca?",
        answer:
          "Não quando bem cuidado. Com escovação regular, shampoo adequado para pelagem escura e proteção solar em dias de sol intenso, o pelo mantém o brilho característico.",
      },
    ],
  },
  // Chocolate: o marrom está no padrão FCI nº 97 e é aceito pela CBKC, então
  // sai com pedigree (corrigido pela responsável em 19/11/2026).
  chocolate: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Chocolate — Filhotes",
    metaDescription:
      "Lulu da Pomerânia Chocolate (Spitz Alemão Anão marrom) em Bragança Paulista, SP. Cor aceita pela CBKC, com pedigree. Consulte os filhotes.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Chocolate",
    intro:
      "O Chocolate é o Spitz Alemão Anão — o Lulu da Pomerânia — de pelagem marrom. Nesta página, o Macho ChocoTan apresenta marcações castanhas sobre o chocolate, diferentes da pelagem marrom uniforme. O marrom consta do padrão FCI nº 97 e é aceito pela CBKC, então o filhote Chocolate sai com pedigree, com emissão e entrega conforme o prazo da entidade responsável e as condições previstas em contrato. O valor depende de cada filhote e da oferta atual.",
    characteristics: [
      "Pelagem marrom, também chamada de chocolate",
      "Marrom consta entre as cores previstas no padrão FCI nº 97 da raça",
      "Cor aceita pela CBKC: o filhote Chocolate sai com pedigree",
      "Temperamento típico da raça — a cor não altera o comportamento",
      "Tamanho de referência da variedade anã: 21 cm ± 3 cm na cernelha (altura)",
    ],
    faqs: [
      {
        question: "Qual o preço do Spitz Alemão Anão (Lulu da Pomerânia) Chocolate?",
        answer: respostaPrecoCor("chocolate"),
      },
      {
        question: "Chocolate e marrom são a mesma cor?",
        answer:
          "Sim. Chocolate é o nome popular da pelagem marrom, que aparece como marrom no padrão FCI nº 97 do Spitz Alemão (Lulu da Pomerânia).",
      },
      {
        question: "O Lulu da Pomerânia Chocolate tem pedigree?",
        answer:
          "Sim. O marrom consta do padrão FCI nº 97, que a CBKC segue, e o Lulu da Pomerânia Chocolate sai com pedigree emitido pela CBKC ou por clube filiado. A emissão e a entrega seguem o prazo da entidade responsável e as condições previstas em contrato.",
      },
      {
        question: "Como vejo um filhote Chocolate?",
        answer:
          "Veja nesta página o Macho ChocoTan e abra sua galeria com 8 fotos reais. Ele tem pelagem chocolate com marcações castanhas. Fale com a equipe pelo WhatsApp para conhecer as opções atuais no atendimento.",
      },
    ],
  },
  // Merle: a cor não consta do padrão FCI nº 97 (20/09/2024), que a CBKC segue,
  // e "qualquer cor não mencionada" é falta desqualificante. Logo, sem pedigree
  // CBKC. A página diz isso e explica o risco do cruzamento merle × merle; não
  // promete saúde nem papel que não existe.
  merle: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Merle — Filhotes",
    metaDescription:
      "Lulu da Pomerânia Merle, o mesclado (Spitz Alemão Anão merle), em Bragança Paulista, SP. Cor fora do padrão FCI: sem pedigree CBKC. Consulte filhotes.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Merle",
    intro:
      "O Merle é o Spitz Alemão Anão — o Lulu da Pomerânia — de pelagem com manchas marmorizadas, que muita gente chama de mesclado ou mescladinho. A cor não consta do padrão FCI nº 97, que a CBKC segue, então o Lulu da Pomerânia Merle não sai com pedigree da CBKC. A documentação de cada filhote é informada no atendimento e escrita no contrato, e o valor depende de cada filhote e da oferta atual.",
    characteristics: [
      "Pelagem com manchas marmorizadas — o desenho é único em cada filhote",
      "Cor fora do padrão FCI nº 97: não sai com pedigree da CBKC",
      "Não se cruza merle com merle, por causa do risco do duplo merle",
      "Temperamento típico da raça — cada filhote tem a sua individualidade",
      "Porte de referência da variedade anã: 21 cm ± 3 cm na cernelha (altura)",
    ],
    faqs: [
      {
        question: "Qual o preço do Spitz Alemão Anão (Lulu da Pomerânia) Merle?",
        answer: respostaPrecoCor("merle"),
      },
      {
        question: "O que é um Lulu da Pomerânia Merle?",
        answer:
          "Merle é um padrão de pelagem com manchas marmorizadas, irregulares, sobre um tom mais claro. Ele vem de um gene que dilui parte da cor de base, e o desenho muda de filhote para filhote.",
      },
      {
        question: "Lulu da Pomerânia mesclado é o mesmo que Merle?",
        answer:
          "Sim. Mesclado ou mescladinho é como muita gente chama o Merle: a pelagem com manchas marmorizadas, irregulares, sobre um tom mais claro. Não confunda com o manchadinho, que é o Particolor, de base branca com manchas bem definidas.",
      },
      {
        question: "O Lulu da Pomerânia Merle tem pedigree?",
        answer:
          "Não pela CBKC. O padrão FCI nº 97, seguido pela CBKC, só aceita as cores listadas nele e desqualifica qualquer outra; o merle não está na lista. A documentação de cada filhote é informada no atendimento e escrita no contrato.",
      },
      {
        question: "O Lulu da Pomerânia Merle é saudável?",
        answer:
          "O risco conhecido está no cruzamento de dois merles: cerca de um quarto da ninhada pode nascer duplo merle, com risco alto de surdez e de problemas nos olhos. Por isso não se cruza merle com merle. Cada filhote passa por consulta veterinária antes da entrega.",
      },
      {
        question: "Merle de olho azul é normal?",
        answer:
          "O gene merle pode deixar um ou os dois olhos azuis, ou com partes azuis. Olho azul sozinho não é doença, mas vale a avaliação do veterinário, principalmente em filhote com muito branco.",
      },
      {
        question: "Como vejo um filhote Merle?",
        answer:
          "Veja nesta página a Fêmea Merle Olhos Azuis e abra a ficha para conferir as 13 fotos da galeria. Fale com a equipe pelo WhatsApp para confirmar as opções atuais e as condições da reserva.",
      },
    ],
  },
  "wolf-sable": {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Cinza-Lobo (Wolf Sable)",
    metaDescription:
      "O que é o Cinza-Lobo (Wolf Sable) no Spitz Alemão Anão (Lulu da Pomerânia): como a coloração se forma e o que diz o padrão da FCI. Cor não divulgada pela By Imperio Dog.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Cinza-Lobo (Wolf Sable)",
    intro:
      "O Cinza-Lobo (Wolf Sable) é a coloração bicolor do Spitz Alemão Anão (Lulu da Pomerânia), com máscara facial cinza sobre base laranja que lembra o padrão do lobo. É reconhecida pela FCI como cor oficial.",
    characteristics: [
      "Coloração bicolor: base laranja com pontas cinza/pretas (sable)",
      "Máscara facial escura — padrão único inconfundível",
      "Cor reconhecida oficialmente pela FCI",
      "Máscara facial cinza sobre base laranja",
      "Temperamento típico da raça — a cor não altera o comportamento",
    ],
    faqs: [
      {
        question: "O que é Cinza-Lobo (Wolf Sable) no Spitz Alemão Anão (Lulu da Pomerânia)?",
        answer:
          "Cinza-Lobo (ou Wolf Sable) descreve uma coloração bicolor onde cada pelo tem base laranja e ponta escura (cinza ou preta), criando o efeito 'lobo'. É uma cor reconhecida oficialmente pela FCI no padrão da raça.",
      },
      {
        question: "A By Imperio Dog trabalha com Cinza-Lobo?",
        answer:
          "O Cinza-Lobo não faz parte das cores divulgadas pela By Imperio Dog. As cores oferecidas são Particolor, Laranja, Creme, Preto, Branco, Chocolate e Merle, com valores individuais consultados na vitrine e no atendimento.",
      },
      {
        question: "O Spitz Cinza-Lobo muda de cor com o tempo?",
        answer:
          "Filhotes Wolf Sable podem parecer mais escuros ao nascer. A coloração definitiva costuma se estabelecer entre 6 e 12 meses de idade.",
      },
      {
        question: "Cinza-Lobo (Wolf Sable) é o mesmo que Sable?",
        answer:
          "Cinza-Lobo (ou Orange Sable) e Sable puro são variações distintas dentro da família Sable. No Cinza-Lobo a base é laranja; no Sable puro a base pode ser mais clara. Ambos são reconhecidos pela FCI.",
      },
    ],
  },
};

// ─── SEO content per sex ──────────────────────────────────────────────────────

export type SexSeo = {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  characteristics: string[];
  faqs: { question: string; answer: string }[];
};

export const SEX_SEO: Record<string, SexSeo> = {
  femea: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Fêmea — Filhotes",
    metaDescription:
      "Filhotes fêmea de Spitz Alemão Anão (Lulu da Pomerânia) em Bragança Paulista, SP. Registro oficial, consulta veterinária, hemograma completo e contrato.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Fêmea",
    intro:
      "A Spitz Fêmea tem pelagem densa e porte compacto dentro do padrão FCI. O temperamento é o típico da raça e varia de filhote para filhote — quem define o comportamento adulto é a genética somada à socialização e à rotina de cada família, não o sexo.",
    characteristics: [
      "Temperamento típico da raça — o sexo não define o comportamento",
      "Pelagem densa e volumosa na fase adulta",
      "Convive bem em família quando a socialização é feita com calma",
      "Preço individual, sem diferença fixa em relação ao macho",
      "Intervalo entre cios variável; cuidados e castração orientados pelo médico-veterinário",
    ],
    faqs: [
      {
        question: "Qual a diferença entre Spitz Fêmea e Macho de temperamento?",
        answer:
          "Não existe uma regra por sexo. O temperamento depende muito mais da genética, da socialização e da rotina da família do que de ser macho ou fêmea. Fêmeas e machos bem socializados convivem igualmente bem em família.",
      },
      {
        question: "Spitz Fêmea é mais cara que Macho?",
        answer:
          RESPOSTA_MACHO_VS_FEMEA,
      },
      {
        question: "Posso castrar a Spitz Fêmea?",
        answer:
          "A decisão e o momento da castração devem ser definidos com o médico-veterinário, considerando cada animal. Benefícios, riscos e possíveis efeitos comportamentais precisam de avaliação individual; não há uma regra universal após o primeiro cio.",
      },
      {
        question: "A Spitz Fêmea pode viver em apartamento?",
        answer:
          "Sim. O Spitz Anão é uma raça excelente para apartamento. Com caminhadas diárias e estimulação mental adequada, adapta-se perfeitamente a espaços menores.",
      },
    ],
  },
  macho: {
    seoTitle: "Spitz Alemão Anão (Lulu da Pomerânia) Macho — Filhotes",
    metaDescription:
      "Filhotes macho de Spitz Alemão Anão (Lulu da Pomerânia) em Bragança Paulista, SP. Registro oficial, consulta veterinária, hemograma completo e contrato.",
    h1: "Spitz Alemão Anão (Lulu da Pomerânia) Macho",
    intro:
      "O Spitz Macho tem porte compacto dentro do padrão FCI e pelagem densa, e deve ser escolhido considerando as características individuais e a rotina da família. O temperamento é o típico da raça e varia de filhote para filhote — quem define o comportamento adulto é a genética somada à socialização e à rotina de cada família, não o sexo.",
    characteristics: [
      "Temperamento típico da raça — o sexo não define o comportamento",
      "Pelagem densa e volumosa — presença marcante",
      "Porte dentro do padrão FCI: 21 cm ± 3 cm na cernelha",
      "Compare características e valor individual",
      "Convive bem em família quando a socialização é feita com calma",
    ],
    faqs: [
      {
        question: "Macho Spitz marca território?",
        answer:
          "A marcação de território é um comportamento comum em machos não castrados. A castração costuma reduzir esse comportamento, e o momento adequado deve ser definido pelo médico-veterinário que acompanha o cão. A criadora orienta o tutor sobre o tema no pós-venda.",
      },
      {
        question: "Macho Spitz briga com outros cães?",
        answer:
          "Não é característico da raça. Com socialização desde filhote e apresentações feitas com calma, o Spitz Macho tende a conviver bem com outros animais.",
      },
      {
        question: "Qual a diferença de preço entre Macho e Fêmea?",
        answer:
          RESPOSTA_MACHO_VS_FEMEA,
      },
      {
        question: "O Macho Spitz é bom para crianças?",
        answer:
          "Sim, desde que a convivência seja supervisionada e as apresentações sejam feitas com calma. Como todo cão de porte pequeno, o Spitz precisa ser manuseado com cuidado por crianças pequenas.",
      },
    ],
  },
};
