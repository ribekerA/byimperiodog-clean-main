import {
  CheckCircle,
  Heart,
  Shield,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SeloDeRegistro } from "@/components/brand/SeloDeRegistro";
import BotaoLigar from "@/components/common/BotaoLigar";
import { WhatsAppIcon as WAIcon } from "@/components/icons/WhatsAppIcon";
import TextTestimonials from "@/components/sections/TextTestimonials";
import { BRAND, FOUNDING_YEAR, SPITZ_DESDE } from "@/domain/config";
import { OG_DEFAULT_IMAGE } from "@/lib/seo";
import { buildWebPageLD } from "@/lib/structured-data";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://byimperiodog.com.br").replace(/\/$/, "");

export const metadata: Metadata = {
  // 81 caracteres com o sufixo da marca: o Google cortava o fim. Aqui o nome
  // usado e o sinonimo, nao o termo principal, porque /sobre disputa consulta
  // de marca e nao a de raca — essa e a /spitz-alemao. Assim o titulo cabe
  // inteiro sem separar "Spitz Alemão Anão" de "Lulu da Pomerânia".
  title: `Sobre o canil — Lulu da Pomerânia desde ${SPITZ_DESDE}`,
  description:
    // 202 caracteres. Reescrita em 152, e o ano deixa de ser literal: passa a
    // vir do FOUNDING_YEAR como no resto do site.
    `By Imperio Dog: desde ${SPITZ_DESDE} dedicada ao Spitz Alemão Anão (Lulu da Pomerânia) em Bragança Paulista, SP, com atendimento especializado e registro oficial.`,
  alternates: { canonical: `${SITE_URL}/sobre` },
  openGraph: {
    images: [OG_DEFAULT_IMAGE],
    type: "website",
    url: `${SITE_URL}/sobre`,
    title: `Sobre a By Imperio Dog — especialistas em Spitz Alemão Anão (Lulu da Pomerânia) desde ${SPITZ_DESDE}`,
    description:
      `Especialistas em Spitz Alemão Anão (Lulu da Pomerânia) desde ${SPITZ_DESDE}. Acompanhamento veterinário, registro oficial e mentoria pós-venda.`,
  },
};

// 11/12/2026: linha do tempo reescrita com a história contada pela
// responsável. A pedido dela, o site usa só o ano de 2013 (sem 2015).
const TIMELINE = [
  {
    year: String(FOUNDING_YEAR),
    title: "Romeu e Julieta, meus Chow Chow",
    description:
      "O começo de tudo foi o meu primeiro casal de Chow Chow. Foi com eles que eu aprendi a cuidar de uma ninhada.",
    emoji: "🐻",
  },
  {
    year: "Os primeiros Spitz",
    title: "Empresa aberta, registro na CBKC e os primeiros Spitz",
    description:
      "Chegaram a Matilda, uma fêmea preta que eu trouxe da Espanha, e o Paul David, um macho laranja. Meus primeiros Spitz Alemão Anão (Lulu da Pomerânia).",
    emoji: "📋",
  },
  {
    year: "Os primeiros bebês",
    title: "Raymond Reddington, Elizabeth Keen e Dembe Zuma",
    description:
      "A primeira ninhada da Matilda com o Paul David. Os nomes são uma homenagem à série The Blacklist. Depois deles, eu não parei mais.",
    emoji: "🍼",
  },
  {
    // "Hoje" não envelhece na virada do ano.
    year: "Hoje",
    title: "Só Spitz, com o mesmo amor do começo",
    description:
      "Hoje eu crio somente o Spitz Alemão Anão (Lulu da Pomerânia) e acompanho cada família depois da entrega, com mentoria pós-venda.",
    emoji: "💚",
  },
] as const;

const VALUES = [
  {
    icon: Shield,
    title: "Transparência absoluta",
    description:
      "Registro oficial, consulta veterinária, hemograma completo, contratos claros e nada de surpresas. Você sabe o que está levando para casa.",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    icon: Heart,
    title: "Vínculo com a família",
    description:
      "Enquanto estão conosco, os filhotes convivem dentro de casa, ao lado da família — com música, vozes, crianças e afeto no dia a dia.",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    icon: CheckCircle,
    title: "Saúde acompanhada",
    description:
      "Hemograma e acompanhamento veterinário antes da entrega. Saúde não é opcional.",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    icon: Users,
    title: "Suporte pós-venda",
    description:
      "Você não fica sozinho depois da entrega. Atendimento direto por WhatsApp com a criadora para tirar dúvidas quando precisar.",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
] as const;

// A coluna da direita descrevia o que "criadores comuns" fazem de errado —
// recibo informal, canil segregado, nenhum laudo. É acusação genérica sobre
// terceiros que não temos como verificar, e o comparativo continua útil sem
// ela. Virou checklist do que o comprador deve confirmar em qualquer criador,
// inclusive aqui. A coluna da esquerda também perdeu o que não é verificável
// publicamente ("SBK", "exames genéticos", "protocolo ENS") e ficou só com o
// que os documentos entregues comprovam.
//
// Segunda passagem, com a responsável confirmando o que existe de fato:
// - "exames genéticos e cardiológicos" viraram "hemograma e acompanhamento
//   veterinário", que é o que realmente se faz antes da entrega;
// - "grupo de WhatsApp", "biblioteca de conteúdos" e "parceiros especializados"
//   saíram — não existem. O que existe é atendimento direto com a criadora;
// - "cláusulas de devolução" saiu porque o contrato não tem essa cláusula.
//   Sobrou o que o contrato de fato é: assinado antes da entrega, por escrito.
const DIFERENCIAIS = [
  {
    label: "Registro oficial",
    us: `Canil com registro CBKC nº ${BRAND.registroCbkc}. Pedigree emitido pela CBKC ou por clube filiado, dentro do sistema FCI, nas cores aceitas pela CBKC (só o Merle, cor fora do padrão FCI, não sai com pedigree CBKC; o Chocolate sai)`,
    check: "Peça o número do registro e confirme qual entidade emitiu",
  },
  {
    label: "Saúde documentada",
    us: "Consulta veterinária, hemograma completo e carteira de vacinação assinada pelo médico-veterinário",
    check: "Confira quais exames foram feitos e quem assinou cada documento",
  },
  {
    label: "Suporte após a entrega",
    us: "Mentoria pós-venda com atendimento direto por WhatsApp",
    check: "Pergunte por quanto tempo o suporte continua depois da entrega",
  },
  {
    label: "Contrato claro",
    us: "Contrato digital assinado antes da entrega, com as condições por escrito",
    check: "Leia o contrato inteiro antes de pagar o sinal",
  },
  {
    label: "Socialização",
    us: "Enquanto estão conosco, os filhotes convivem dentro de casa, com a rotina da família",
    check: "Pergunte onde os filhotes passam o dia e com quem convivem",
  },
] as const;

export default function SobrePage() {
  const waLink = buildWhatsAppLink({
    message: "Olá! Quero conhecer mais sobre a criadora e o processo da By Imperio Dog.",
    utmSource: "sobre",
    utmCampaign: "sobre-cta",
  });

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Sobre", item: `${SITE_URL}/sobre` },
    ],
  };
  const webPageLd = buildWebPageLD({
    path: "/sobre",
    name: "Sobre a By Imperio Dog",
    description: `Especialistas em Spitz Alemão Anão (Lulu da Pomerânia) desde ${SPITZ_DESDE}. Acompanhamento veterinário, registro oficial e mentoria pós-venda em Bragança Paulista.`,
  });


  return (
    <div>
      <script id="ld-breadcrumb-sobre" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script id="ld-webpage-sobre" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }} />

      {/* ── Hero pessoal ─────────────────────────────────────────────────────── */}
      <section className="faixa-topo relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-zinc-900 px-5 py-20 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 20% 50%, #059669 0%, transparent 55%), radial-gradient(ellipse at 80% 30%, #065f46 0%, transparent 55%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-5xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/50 bg-emerald-900/40 px-4 py-1 text-xs font-bold uppercase tracking-widest text-emerald-300">
            Nossa história
          </span>
          <h1 className="mt-5 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Comecei em {FOUNDING_YEAR}, com um casal de Chow Chow.
          </h1>
          <p className="mt-4 max-w-5xl text-xl text-zinc-300 sm:text-2xl">
            Hoje, cada filhote que apresentamos conta com{" "}
            <strong className="text-emerald-400">mais de uma década de aprendizado</strong>,
            afeto e responsabilidade.
          </p>
          <p className="mt-4 max-w-5xl text-lg text-zinc-300 leading-relaxed sm:text-xl">
            A By Imperio Dog nasceu em Bragança Paulista, SP, de uma paixão genuína pelo
            Spitz Alemão Anão (Lulu da Pomerânia). Não somos uma fábrica de filhotes —
            somos uma família que escolheu fazer isso com seriedade.
          </p>
          <div className="pt-ctas pt-ctas-esquerda mt-8">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="pt-cta pt-cta-wa"
            >
              <WAIcon size={18} aria-hidden />
              Vamos conversar sobre o seu novo amor
            </a>
            <BotaoLigar formato="numero" local="sobre_hero" className="pt-cta pt-cta-tel" />
            <Link
              href="/filhotes"
              className="pt-cta pt-cta-ver"
            >
              Ver a vitrine de filhotes
            </Link>
          </div>
          </div>
          {/* A assinatura do site: o registro como carimbo (SeloDeRegistro). */}
          <SeloDeRegistro tom="escuro" tamanho={168} className="shrink-0 self-center" />
        </div>
      </section>

      {/* ── Foto enviada pela responsável em 08/12/2026, só a foto, sem nome. */}
      <section className="bg-[#fbf6ec] px-5 py-12 sm:py-16">
        <figure className="sobre-criadora-moldura mx-auto max-w-7xl">
          <Image
            src="/images/sobre/criadora-com-filhotes-1600.webp"
            alt="Filhotes no jardim do canil By Imperio Dog"
            width={1600}
            height={832}
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="h-auto w-full rounded-[18px]"
          />
        </figure>
      </section>

      {/* ── Como tudo começou: história contada pela responsável em 11/12/2026,
          em primeira pessoa, sem nome. Fotos dos Chow Chow ainda não enviadas. */}
      <section className="bg-[#fbf6ec] px-5 pb-16 sm:pb-20" aria-labelledby="sobre-comeco">
        <div className="mx-auto max-w-6xl">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-700">Como tudo começou</span>
          <h2 id="sobre-comeco" className="mt-3 max-w-4xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            Eu achei que era um filhote de Chow Chow. Era um Lulu.
          </h2>
          <div className="mt-8 grid gap-6 text-lg leading-relaxed text-zinc-700 lg:grid-cols-2 lg:gap-x-12">
            <p>
              Eu sou apaixonada por Chow Chow. Em {FOUNDING_YEAR} comecei a criar com o meu
              primeiro casal, o <strong>Romeu</strong> e a <strong>Julieta</strong>, e foi com eles
              que eu aprendi o que é cuidar de verdade de uma ninhada.
            </p>
            <p>
              Um dia eu vi um cachorrinho todo peludo e perguntei para a senhora que estava com ele
              se era um filhote de Chow Chow. Ela disse que não: era um Lulu da Pomerânia, o Spitz
              Alemão. Os dois parecem mesmo uns ursinhos. Foi ali que tudo mudou.
            </p>
            <p>
              Depois abri a minha empresa, registrei o canil na CBKC e comecei a criar o
              Spitz Alemão Anão (Lulu da Pomerânia). Os meus primeiros foram a <strong>Matilda</strong>,
              uma fêmea preta que eu trouxe da Espanha, e o <strong>Paul David</strong>, um macho laranja.
            </p>
            <p>
              Deles nasceram os meus três primeiros bebês: <strong>Raymond Reddington</strong>,{" "}
              <strong>Elizabeth Keen</strong> e <strong>Dembe Zuma</strong>, uma homenagem à série
              The Blacklist. Depois deles, eu não parei mais.
            </p>
            <p className="lg:col-span-2">
              Os meus Chow Chow viveram muitos anos ao meu lado: 13, 15, 16 e 18 anos. Hoje eu crio
              somente o Spitz, mas foi com eles que aprendi que um cachorro é família a vida inteira.
              É isso que eu quero para cada filhote que sai daqui.
            </p>
          </div>
        </div>
      </section>

      {/* ── Timeline ─────────────────────────────────────────────────────────── */}
      <section className="bg-white px-5 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-600">Nossa trajetória</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Desde {FOUNDING_YEAR} construindo confiança
            </h2>
          </div>
          <ol className="relative space-y-0" aria-label="Linha do tempo da By Imperio Dog">
            {TIMELINE.map((item, i) => (
              <li key={item.year} className="relative flex gap-6 pb-10 last:pb-0">
                {/* Linha vertical */}
                {i < TIMELINE.length - 1 && (
                  <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-emerald-100" aria-hidden />
                )}
                {/* Círculo */}
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-emerald-200 bg-emerald-50 shadow-sm">
                  <span className="text-base" aria-hidden>{item.emoji}</span>
                </div>
                <div className="flex-1 pt-1.5">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">{item.year}</span>
                  <h3 className="mt-1 text-lg font-bold text-zinc-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Valores ──────────────────────────────────────────────────────────── */}
      <section className="border-t border-[#d4a84b]/30 bg-white px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-600">O que nos guia</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Nossos valores
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <article
                key={value.title}
                className={`flex flex-col gap-4 rounded-2xl border p-6 transition hover:shadow-md ${value.color}`}
              >
                <value.icon className="h-7 w-7" aria-hidden />
                <div>
                  <h3 className="font-bold text-base">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{value.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Diferenciais comparativos ─────────────────────────────────────────── */}
      <section className="border-t border-[#d4a84b]/30 bg-white px-5 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <SeloDeRegistro tom="claro" tamanho={96} className="mx-auto mb-4" />
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-600">Comparativo</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              O que verificar antes de escolher
            </h2>
            <p className="mt-3 text-zinc-500">
              Use esta lista para comparar qualquer criador — inclusive nós.
            </p>
          </div>

          {/* Antes havia dois blocos com o mesmo conteúdo: cards em `sm:hidden`
              e tabela em `hidden sm:block`. Os dois iam para o HTML, então o
              comparativo inteiro aparecia duplicado no código-fonte da página.
              Agora o texto é escrito uma vez só e apenas o layout muda por CSS:
              cards empilhados abaixo de sm, grade de 3 colunas a partir de sm. */}
          <div className="space-y-3 sm:space-y-0 sm:overflow-hidden sm:rounded-2xl sm:border sm:border-zinc-100 sm:shadow-sm">
            {/* Cabeçalho: só existe no layout de colunas. Abaixo de sm, cada
                card repete os rótulos inline. */}
            <div className="hidden grid-cols-[1.5fr,1fr,1fr] bg-zinc-50 text-xs font-bold uppercase tracking-wider text-zinc-500 sm:grid">
              <div className="px-5 py-3">Critério</div>
              <div className="px-5 py-3 text-emerald-700">By Imperio Dog</div>
              <div className="px-5 py-3 text-zinc-500">O que confirmar em qualquer criador</div>
            </div>

            {DIFERENCIAIS.map((row, i) => (
              <article
                key={row.label}
                className={`rounded-2xl border border-zinc-100 bg-white p-4 shadow-sm sm:grid sm:grid-cols-[1.5fr,1fr,1fr] sm:rounded-none sm:border-0 sm:border-t sm:p-0 sm:shadow-none ${
                  i % 2 === 0 ? "sm:bg-white" : "sm:bg-zinc-50/50"
                }`}
              >
                <h3 className="text-sm font-bold text-zinc-800 sm:flex sm:items-start sm:px-5 sm:py-4 sm:font-semibold">
                  {row.label}
                </h3>
                <div className="mt-3 flex items-start gap-2 sm:mt-0 sm:px-5 sm:py-4">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 sm:hidden">
                      By Imperio Dog
                    </p>
                    <p className="text-sm text-zinc-700">{row.us}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-start gap-2 sm:mt-0 sm:px-5 sm:py-4">
                  {/* Era um "×", que fazia sentido quando a coluna listava o que
                      outros criadores deixam de fazer. Agora são perguntas a
                      fazer, então a seta indica ação em vez de reprovação. */}
                  <span className="mt-0.5 h-4 w-4 shrink-0 text-center text-lg leading-none text-zinc-300" aria-hidden>
                    →
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 sm:hidden">
                      O que confirmar
                    </p>
                    <p className="text-sm text-zinc-500">{row.check}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Depoimentos ──────────────────────────────────────────────────────── */}
      <section className="border-t border-[#d4a84b]/30 bg-white px-5 py-4">
        <div className="mx-auto max-w-6xl">
          <div className="mb-2 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-600">Famílias reais</span>
          </div>
        </div>
        <TextTestimonials />
      </section>

      {/* O CTA final em verde-esmeralda saiu em 17/11/2026: vinha colado na
          chamada do rodapé ("Cada filhote tem uma família..."), e as duas faixas
          seguidas pediam a mesma coisa. A vitrine continua a um clique no topo. */}
    </div>
  );
}
