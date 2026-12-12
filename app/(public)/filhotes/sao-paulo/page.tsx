import { MapPin, Phone, Shield, Star, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import StaticCatalog from "@/components/catalog/StaticCatalog";
import BotaoLigar from "@/components/common/BotaoLigar";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { buttonVariants } from "@/components/ui/button";
import { CIDADES } from "@/content/cidades";
import { puppiesPublicados } from "@/content/puppies-static";
import { REGRA_DE_ENTREGA } from "@/domain/public-truth";
import { cn } from "@/lib/cn";
import { canonical } from "@/lib/seo.core";
import { buildFaqPageLD, buildWebPageLD } from "@/lib/structured-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://byimperiodog.com.br";
const WA_PHONE = process.env.NEXT_PUBLIC_WA_PHONE?.replace(/\D/g, "") || "5511968633239";
const WA_LINK = `https://wa.me/${WA_PHONE}`;

export const metadata: Metadata = {
  // O nome da raça vai inteiro por decisão de 06/11/2026, mesmo que o Google
  // corte o estado no fim do título.
  title: "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) em São Paulo",
  description:
    // 184 caracteres. Reescrita em 134. Sai "criadora de referência": é um
    // superlativo sem nada que o comprove.
    "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) para famílias de São Paulo: fotos, registro oficial e atendimento direto com a criadora.",
  alternates: { canonical: canonical("/filhotes/sao-paulo") },
  openGraph: {
    type: "website",
    url: canonical("/filhotes/sao-paulo"),
    title: "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) em São Paulo",
    description: "Spitz Alemão Anão (Lulu da Pomerânia) para famílias de São Paulo. Retirada ou entrega combinadas antes da reserva.",
    images: [{ url: "/spitz-hero-desktop.webp", width: 1400, height: 933 }],
  },
};

// Tres respostas foram reescritas nesta lista.
//
// A primeira dizia "Fazemos entrega (...) A entrega e segura, com transporte
// especializado para filhotes". O canil nao opera transporte: quem retira e o
// tutor, ou quem leva e uma transportadora que ele contrata. Garantir a
// seguranca de um trajeto que nao se conduz e prometer por conta de terceiro.
//
// A segunda comecava com "Sim!" e prometia "conhecer os filhotes e os pais".
// Visita nao e direito universal, e conhecer os pais nunca foi confirmado
// como parte de nenhuma visita.
//
// A terceira dizia que para capital e Grande SP a entrega "geralmente e
// inclusa ou tem valor simbolico". Frete gratis nao existe aqui, e "valor
// simbolico" e um numero que a pessoa preenche sozinha na cabeca — e cobra
// depois.
// Fatos de retirada e entrega confirmados pelo canil em 17/11/2026: o tutor
// pode buscar no canil, combinar encontro no meio do caminho ou contratar
// transportadora, e o frete e sempre por conta dele. Distancias sao de
// estrada, aproximadas. Avião e "todo o Brasil" continuam fora do texto
// publico (regra entrega-fora-do-texto-neutro em domain/public-truth).
const faqSP = [
  {
    question: "Como funciona a retirada ou a entrega?",
    answer: REGRA_DE_ENTREGA,
  },
  {
    question: "Qual a distância da capital paulista até o canil do Lulu da Pomerânia?",
    answer:
      "O canil do Lulu da Pomerânia fica em Bragança Paulista, a cerca de 90 km da capital pela Rodovia Fernão Dias. Quem vem de Campinas ou do Vale do Paraíba chega ao canil do Lulu da Pomerânia pela Rodovia Dom Pedro I, que cruza a Fernão Dias em Atibaia.",
  },
  {
    question: "Dá para receber o Lulu da Pomerânia sem ir até Bragança Paulista?",
    answer:
      "Sim, a família paulista pode combinar um encontro no meio do caminho ou contratar uma transportadora de animais para levar o Lulu da Pomerânia. O frete do Lulu da Pomerânia é sempre por conta do tutor, e local, prazo e valor do Lulu da Pomerânia são combinados antes da reserva.",
  },
  {
    question: "Posso visitar o criatório do Lulu da Pomerânia em Bragança Paulista?",
    answer:
      "Visitas ao criatório do Lulu da Pomerânia são combinadas caso a caso com a criadora pelo WhatsApp. Data e horário da visita ao Lulu da Pomerânia ficam acertados antes, pela conversa.",
  },
  {
    question: "Os filhotes já vêm vacinados e vermifugados?",
    answer:
      "Sim. Todos os filhotes são entregues com protocolo vacinal em dia conforme a idade do filhote, com carteira de vacinação assinada pelo médico-veterinário e orientação para as doses seguintes, além de vermifugação em dia, consulta veterinária antes da entrega e hemograma completo.",
  },
  {
    question: "Qual o tamanho de um Spitz Alemão Anão (Lulu da Pomerânia) adulto?",
    answer:
      "O padrão FCI nº 97 define a cernelha (altura) em 21 cm ± 3 cm e determina que o peso seja proporcional ao tamanho do cão — na prática, adultos costumam ficar entre 1,5 kg e 3,5 kg. São cães de porte pequeno, ideais para apartamentos.",
  },
];

export default function FilhotesSaoPauloPage() {
  const waText = "Olá! Gostaria de informações sobre filhotes de Spitz Alemão Anão (Lulu da Pomerânia) disponíveis em São Paulo.";
  const waLink = `${WA_LINK}?text=${encodeURIComponent(waText)}`;

  // Uma empresa so no grafo. Cada pagina de estado emitia um LocalBusiness
  // proprio, com @id proprio: para o Google eram tres negocios distintos,
  // todos declarando o mesmo telefone e o mesmo endereco em Braganca
  // Paulista. O canil e um so e ja esta descrito por buildLocalBusinessLD(),
  // emitido uma vez no layout publico. Aqui a pagina se descreve como
  // pagina e aponta para aquele no, em vez de inventar uma filial.
  const webPageLd = buildWebPageLD({
    path: "/filhotes/sao-paulo",
    name: "Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) em São Paulo",
    // Mesma imagem do og:image desta pagina: primaryImageOfPage e og:image
    // apontando para arquivos diferentes e um sinal contraditorio.
    image: "/spitz-hero-desktop.webp",
    imageWidth: 1400,
    imageHeight: 933,
  });


  // Breadcrumb
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Filhotes", item: `${SITE_URL}/filhotes` },
      { "@type": "ListItem", position: 3, name: "São Paulo", item: `${SITE_URL}/filhotes/sao-paulo` },
    ],
  };

  return (
    <>
      <script
        id="webpage-sp-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
      <script
        id="breadcrumb-sp-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {/* Dados estruturados (perguntas frequentes) das perguntas visíveis (10/12/2026). */}
      <script
        id="faq-sp-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqPageLD("/filhotes/sao-paulo", faqSP)) }}
      />

      <div className="bg-[var(--bg)] pb-24 pt-16">
        {/* Hero Section */}
        <section className="faixa-topo mx-auto max-w-6xl px-5 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-sm font-semibold">
            <MapPin className="h-4 w-4 text-[var(--marca-texto)]" />
            Canil em Bragança Paulista (SP)
          </div>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            Filhotes de Spitz Alemão Anão (Lulu da Pomerânia){" "}
            <span className="block text-[var(--marca-texto)]">em São Paulo (SP)</span>
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg text-[var(--text-muted)]">
            O canil do Lulu da Pomerânia fica em Bragança Paulista, a cerca de 90 km da capital pela Rodovia Fernão Dias. Conforme a disponibilidade, a família paulista pode buscar o Lulu da Pomerânia no canil, combinar um encontro no meio do caminho ou contratar uma transportadora de animais. O frete do Lulu da Pomerânia é por conta do tutor, e local, prazo e valor do Lulu da Pomerânia são combinados antes da reserva.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "lg" }), "!h-auto min-h-12 gap-2 !whitespace-normal py-2 text-center")}
            >
              <WhatsAppIcon className="h-5 w-5" />
              Vamos conversar sobre o seu novo amor
            </a>
            <BotaoLigar formato="numero" local="cidade_topo" className="!h-auto min-h-12 rounded-lg px-6 py-2 text-sm" />
            <Link href="#vitrine" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
              Ver a Vitrine de Filhotes
            </Link>
          </div>
        </section>

        {/* Diferenciais */}
        <section className="mx-auto mt-20 max-w-6xl px-5">
          {/* 2×2 no celular (crítica de design de 17/11/2026): empilhados, os quatro
              ocupavam uma tela inteira para quatro frases. */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-8 lg:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)]/10 sm:mb-4 sm:h-16 sm:w-16">
                <Truck className="h-6 w-6 text-[var(--marca-texto)] sm:h-8 sm:w-8" />
              </div>
              <h3 className="mb-2 font-bold text-[var(--text)]">Retirada ou entrega</h3>
              <p className="text-sm text-[var(--text-muted)]">
                Local, prazo e condições combinados antes da reserva
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)]/10 sm:mb-4 sm:h-16 sm:w-16">
                <Shield className="h-6 w-6 text-[var(--marca-texto)] sm:h-8 sm:w-8" />
              </div>
              <h3 className="mb-2 font-bold text-[var(--text)]">Registro oficial</h3>
              <p className="text-sm text-[var(--text-muted)]">Todos os filhotes com registro oficial</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)]/10 sm:mb-4 sm:h-16 sm:w-16">
                <Star className="h-6 w-6 text-[var(--marca-texto)] sm:h-8 sm:w-8" />
              </div>
              <h3 className="mb-2 font-bold text-[var(--text)]">Criação Especializada</h3>
              <p className="text-sm text-[var(--text-muted)]">Spitz Alemão Anão (Lulu da Pomerânia) como única raça, em Bragança Paulista (SP)</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)]/10 sm:mb-4 sm:h-16 sm:w-16">
                <Phone className="h-6 w-6 text-[var(--marca-texto)] sm:h-8 sm:w-8" />
              </div>
              <h3 className="mb-2 font-bold text-[var(--text)]">Suporte pós-venda</h3>
              <p className="text-sm text-[var(--text-muted)]">Contato direto com a criadora pelo WhatsApp</p>
            </div>
          </div>
        </section>

        {/* Vitrine de filhotes */}
        <section id="vitrine" className="mx-auto mt-20 max-w-7xl px-5">
          {/* Era "Filhotes Disponíveis" — a página anunciava estoque em cima
              de uma vitrine de fotos permanentes, que continuam no ar depois
              que aquele filhote encontra a família dele. */}
          <h2 className="mb-4 text-center text-3xl font-bold text-[var(--text)]">Vitrine de filhotes</h2>
          <p className="mb-8 text-center text-sm text-[var(--text-muted)]">
            Fotos reais das cores e dos sexos com que a By Imperio Dog trabalha.{" "}
            <span className="font-medium text-[var(--text)]">Consulte as opções atuais pelo WhatsApp.</span>
          </p>
          {/* PuppiesGrid busca o catálogo no Supabase pelo navegador, então o
              HTML servido nestas três páginas saía sem filhote nenhum: o Google
              indexava uma seção vazia e o visitante via a página em branco até o
              fetch responder. StaticCatalog já chega renderizado do servidor. */}
          <StaticCatalog puppies={puppiesPublicados as any[]} />
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-20 max-w-4xl px-5">
          <h2 className="mb-8 text-center text-3xl font-bold text-[var(--text)]">Perguntas Frequentes - São Paulo</h2>
          <div className="space-y-4">
            {faqSP.map((item, idx) => (
              <details
                key={idx}
                className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-all hover:border-[var(--brand)]"
              >
                <summary className="flex cursor-pointer items-start justify-between gap-4 font-semibold text-[var(--text)] marker:content-none">
                  <span>{item.question}</span>
                  <span className="flex-shrink-0 text-[var(--marca-texto)] transition-transform group-open:rotate-180">▼</span>
                </summary>
                <p className="mt-4 text-[var(--text-muted)]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Cidades do estado (10/12/2026): content/cidades.ts. */}
        <section className="mx-auto mt-16 max-w-4xl px-5 text-center">
          <h2 className="text-xl font-bold text-[var(--text)]">Famílias destas cidades</h2>
          <ul className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
            {CIDADES.filter((c) => c.uf === "SP").map((c) => (
              <li key={c.slug}>
                <Link href={`/filhotes/cidade/${c.slug}`} className="rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-[var(--brand)]">
                  {c.nome} · {c.km} km do canil
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA Final */}
        <section className="mx-auto mt-20 max-w-4xl px-5 text-center">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 lg:p-12">
            <h2 className="text-3xl font-bold text-[var(--text)]">Pronto para ter seu Spitz Alemão Anão (Lulu da Pomerânia) em São Paulo?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
              Fale com a criadora e combine a retirada ou a entrega antes da reserva.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "lg" }), "gap-2")}
            >
              <WhatsAppIcon className="h-5 w-5" />
              Falar no WhatsApp
            </a>
            <BotaoLigar formato="numero" local="cidade_fim" className="h-11 rounded-lg px-6 text-sm" />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
