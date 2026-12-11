import { MapPin, Phone, Shield, Star, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import StaticCatalog from "@/components/catalog/StaticCatalog";
import BotaoLigar from "@/components/common/BotaoLigar";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { buttonVariants } from "@/components/ui/button";
import { CIDADES, cidadePorSlug } from "@/content/cidades";
import { puppiesPublicados } from "@/content/puppies-static";
import { BRAND } from "@/domain/config";
import { REGRA_DE_ENTREGA } from "@/domain/public-truth";
import { cn } from "@/lib/cn";
import { canonical } from "@/lib/seo.core";
import { buildFaqPageLD, buildWebPageLD } from "@/lib/structured-data";

// Páginas por cidade (10/12/2026). Mesmo modelo de /filhotes/sao-paulo: a
// distância real até o canil, a regra única de retirada ou entrega e a vitrine.
// Nenhuma promete entrega na cidade; ver content/cidades.ts.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://byimperiodog.com.br";
const WA_PHONE = process.env.NEXT_PUBLIC_WA_PHONE?.replace(/\D/g, "") || "5511968633239";
const WA_LINK = `https://wa.me/${WA_PHONE}`;

type Props = { params: Promise<{ cidade: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CIDADES.map((c) => ({ cidade: c.slug }));
}

function titulo(nome: string, uf: string) {
  return `Spitz Alemão Anão (Lulu da Pomerânia) em ${nome} (${uf})`;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { cidade: slug } = await props.params;
  const cidade = cidadePorSlug(slug);
  if (!cidade) return {};
  const caminho = `/filhotes/cidade/${cidade.slug}`;
  const description =
    `Filhotes de Spitz Alemão Anão (Lulu da Pomerânia) para famílias de ${cidade.nome}: ` +
    `canil a cerca de ${cidade.km} km, em Bragança Paulista. Fotos, registro oficial e ${BRAND.contact.phoneDisplay}.`;
  return {
    title: titulo(cidade.nome, cidade.uf),
    description,
    alternates: { canonical: canonical(caminho) },
    openGraph: {
      type: "website",
      url: canonical(caminho),
      title: titulo(cidade.nome, cidade.uf),
      description,
      images: [{ url: "/spitz-hero-desktop.webp", width: 1400, height: 933 }],
    },
  };
}

export default async function FilhotesCidadePage(props: Props) {
  const { cidade: slug } = await props.params;
  const cidade = cidadePorSlug(slug);
  if (!cidade) notFound();

  const caminho = `/filhotes/cidade/${cidade.slug}`;
  const nome = cidade.nome;
  const waText = `Olá! Moro em ${nome} (${cidade.uf}) e gostaria de informações sobre os filhotes de Spitz Alemão Anão (Lulu da Pomerânia).`;
  const waLink = `${WA_LINK}?text=${encodeURIComponent(waText)}`;

  const faq = [
    {
      question: `Qual a distância de ${nome} até o canil do Lulu da Pomerânia?`,
      answer:
        `O canil fica em Bragança Paulista (SP), a cerca de ${cidade.km} km de ${nome} por estrada, ` +
        `${cidade.tempo} de carro ${cidade.caminho}. A distância é aproximada, de centro a centro.`,
    },
    {
      question: "Como funciona a retirada ou a entrega?",
      answer: REGRA_DE_ENTREGA,
    },
    {
      question: `Dá para receber o Lulu da Pomerânia sem sair de ${nome}?`,
      answer:
        `A família de ${nome} pode combinar um encontro no meio do caminho ou contratar uma transportadora de animais. ` +
        "O frete é sempre por conta do tutor, e local, prazo e valor são combinados antes da reserva.",
    },
    {
      question: "Posso visitar o canil antes de reservar?",
      answer:
        "Visitas ao canil em Bragança Paulista são combinadas caso a caso com a criadora pelo WhatsApp, com data e horário acertados antes.",
    },
    {
      question: "Os filhotes já vêm vacinados e vermifugados?",
      answer:
        "Sim. Os filhotes são entregues com vacinação e vermifugação em dia conforme a idade, carteira de vacinação assinada pelo médico-veterinário, consulta veterinária antes da entrega e hemograma completo.",
    },
    {
      question: `Como falar com o canil de ${nome}?`,
      answer:
        `Pelo WhatsApp ou pelo telefone ${BRAND.contact.phoneDisplay}. A criadora confirma as opções atuais, os valores e as condições no atendimento.`,
    },
  ];

  const webPageLd = buildWebPageLD({
    path: caminho,
    name: titulo(nome, cidade.uf),
    image: "/spitz-hero-desktop.webp",
    imageWidth: 1400,
    imageHeight: 933,
  });

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Filhotes", item: `${SITE_URL}/filhotes` },
      ...(cidade.estado
        ? [{ "@type": "ListItem", position: 3, name: cidade.estado.nome, item: `${SITE_URL}${cidade.estado.href}` }]
        : []),
      { "@type": "ListItem", position: cidade.estado ? 4 : 3, name: nome, item: `${SITE_URL}${caminho}` },
    ],
  };

  const faqLd = buildFaqPageLD(caminho, faq);

  const outras = CIDADES.filter((c) => c.slug !== cidade.slug);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <div className="bg-[var(--bg)] pb-24 pt-16">
        <section className="faixa-topo mx-auto max-w-6xl px-5 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-sm font-semibold">
            <MapPin className="h-4 w-4 text-[var(--marca-texto)]" />
            Canil em Bragança Paulista (SP) · {cidade.km} km de {nome}
          </div>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            Spitz Alemão Anão (Lulu da Pomerânia){" "}
            <span className="block text-[var(--marca-texto)]">
              em {nome} ({cidade.uf})
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg text-[var(--text-muted)]">
            Para as famílias de {nome} e da {cidade.regiao}: o canil do Lulu da Pomerânia fica em Bragança Paulista, a
            cerca de {cidade.km} km, {cidade.tempo} de carro {cidade.caminho}. Conforme a disponibilidade, dá para buscar
            o filhote no canil, combinar um encontro no meio do caminho ou contratar uma transportadora de animais. O
            frete é por conta do tutor, e local, prazo e valor são combinados antes da reserva.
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

        <section className="mx-auto mt-20 max-w-6xl px-5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-8 lg:grid-cols-4">
            {[
              { Icone: Truck, t: "Retirada ou entrega", d: "Local, prazo e condições combinados antes da reserva" },
              { Icone: Shield, t: "Registro oficial", d: "Todos os filhotes com registro oficial" },
              { Icone: Star, t: "Criação especializada", d: "Spitz Alemão Anão (Lulu da Pomerânia) como única raça" },
              { Icone: Phone, t: "Fale direto", d: `WhatsApp ou telefone ${BRAND.contact.phoneDisplay}` },
            ].map(({ Icone, t, d }) => (
              <div key={t} className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)]/10 sm:mb-4 sm:h-16 sm:w-16">
                  <Icone className="h-6 w-6 text-[var(--marca-texto)] sm:h-8 sm:w-8" />
                </div>
                <h2 className="mb-2 text-base font-bold text-[var(--text)]">{t}</h2>
                <p className="text-sm text-[var(--text-muted)]">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="vitrine" className="mx-auto mt-20 max-w-7xl px-5">
          <h2 className="mb-4 text-center text-3xl font-bold text-[var(--text)]">Vitrine de filhotes</h2>
          <p className="mb-8 text-center text-sm text-[var(--text-muted)]">
            Fotos reais das cores e dos sexos com que a By Imperio Dog trabalha.{" "}
            <span className="font-medium text-[var(--text)]">Consulte as opções atuais pelo WhatsApp.</span>
          </p>
          <StaticCatalog puppies={puppiesPublicados as any[]} />
        </section>

        <section className="mx-auto mt-20 max-w-4xl px-5">
          <h2 className="mb-8 text-center text-3xl font-bold text-[var(--text)]">Perguntas frequentes · {nome}</h2>
          <div className="space-y-4">
            {faq.map((item) => (
              <details
                key={item.question}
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

        <section className="mx-auto mt-16 max-w-4xl px-5 text-center">
          <h2 className="text-xl font-bold text-[var(--text)]">Famílias de outras cidades</h2>
          <ul className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
            {cidade.estado ? (
              <li>
                <Link href={cidade.estado.href} className="rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-[var(--brand)]">
                  {cidade.estado.nome} (estado)
                </Link>
              </li>
            ) : null}
            {outras.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/filhotes/cidade/${c.slug}`}
                  className="rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-[var(--brand)]"
                >
                  {c.nome} ({c.uf})
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto mt-16 max-w-4xl px-5 text-center">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 lg:p-12">
            <h2 className="text-3xl font-bold text-[var(--text)]">
              Seu Spitz Alemão Anão (Lulu da Pomerânia) em {nome}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
              Fale com a criadora e combine a retirada ou a entrega antes da reserva.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a href={waLink} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ size: "lg" }), "gap-2")}>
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
