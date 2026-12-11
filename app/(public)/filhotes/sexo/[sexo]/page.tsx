import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";

import AvisoDeNinhada from "@/components/catalog/AvisoDeNinhada";
import CartaoDeFechamento from "@/components/catalog/CartaoDeFechamento";
import StaticPuppyCard from "@/components/catalog/StaticPuppyCard";
import BotaoLigar from "@/components/common/BotaoLigar";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { ALL_SEXES, getPuppiesBySex, SEX_SEO } from "@/lib/catalog-utils";
import { OG_DEFAULT_IMAGE } from "@/lib/seo";
import { buildBreadcrumbLD } from "@/lib/structured-data";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ sexo: string }> };

export function generateStaticParams() {
  return ALL_SEXES.map((sexo) => ({ sexo }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const seo = SEX_SEO[params.sexo];
  if (!seo) return { title: "Filhotes por Sexo" };
  return {
    title: seo.seoTitle,
    description: seo.metaDescription,
    alternates: { canonical: `/filhotes/sexo/${params.sexo}` },
    openGraph: { images: [OG_DEFAULT_IMAGE], title: seo.seoTitle, description: seo.metaDescription, type: "website" },
  };
}

// O STATUS_CONFIG com "Disponível" / "Reservado" / "Vendido" saiu daqui em
// 26/08/2026, junto com o selo que ele pintava em cada card. A página de sexo é
// uma referência visual permanente de macho e de fêmea: as fotos continuam no
// ar depois que aquele animal sai, e o selo passava a mentir no dia seguinte.
// Quem sabe o que existe hoje é o atendimento.

export default async function SexLandingPage(props: Props) {
  const params = await props.params;
  const seo = SEX_SEO[params.sexo];
  if (!seo) notFound();

  const puppies = getPuppiesBySex(params.sexo);
  const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://byimperiodog.com.br").replace(/\/$/, "");

  const breadcrumbLd = buildBreadcrumbLD([
    { name: "Início", url: `${SITE_URL}/` },
    { name: "Filhotes", url: `${SITE_URL}/filhotes` },
    { name: seo.h1, url: `${SITE_URL}/filhotes/sexo/${params.sexo}` },
  ]);

  const waLink = buildWhatsAppLink({
    message: `Olá! Vi a vitrine de ${seo.h1} Spitz Alemão Anão (Lulu da Pomerânia) no site e gostaria de conhecer as opções atuais e os valores.`,
    utmSource: "site",
    utmMedium: "sex_page",
    utmCampaign: "filhote_sexo",
    utmContent: params.sexo,
  });

  const otherSex = ALL_SEXES.find((s) => s !== params.sexo);

  return (
    <>
      <script id="ld-breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="faixa-topo">
        {/* Breadcrumb */}
        <nav aria-label="Navegação estrutural" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-zinc-500">
            <li><Link href="/" className="hover:text-emerald-700 hover:underline">Início</Link></li>
            <li aria-hidden="true" className="text-zinc-300">/</li>
            <li><Link href="/filhotes" className="hover:text-emerald-700 hover:underline">Filhotes</Link></li>
            <li aria-hidden="true" className="text-zinc-300">/</li>
            <li className="font-medium text-zinc-900" aria-current="page">{seo.h1}</li>
          </ol>
        </nav>

        {/* Header */}
        <header className="mx-auto max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">{seo.h1}</h1>
          <p className="mt-4 text-lg leading-relaxed text-zinc-600">{seo.intro}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl bg-emerald-600 px-6 text-base font-semibold text-white shadow-lg transition hover:bg-emerald-700"
          >
            <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
            Consultar opções atuais
          </a>
          <BotaoLigar formato="numero" local="sexo_topo" className="min-h-[52px] rounded-xl px-6 text-base" />
          </div>
        </header>
        </div>

        {/* Characteristics */}
        <section className="mt-12" aria-labelledby="char-heading">
          <h2 id="char-heading" className="mb-4 text-lg font-bold text-zinc-900">Por que {seo.h1}?</h2>
          <ul className="space-y-2">
            {seo.characteristics.map((c) => (
              <li key={c} className="flex items-start gap-2 text-zinc-700">
                <span className="mt-1 text-emerald-600" aria-hidden="true">✓</span>
                {c}
              </li>
            ))}
          </ul>
        </section>

        {/* Puppies grid */}
        <section className="mt-14" aria-labelledby="puppies-heading">
          {/* Era `${seo.h1} disponíveis (${puppies.length})` — contador de
              estoque no título da seção, lido de um arquivo que só muda em
              deploy. O título nomeia o recorte da vitrine; o número saiu. */}
          <h2 id="puppies-heading" className="mb-2 text-2xl font-bold text-zinc-900">
            {puppies.length > 0 ? seo.h1 : "Fale com a equipe"}
          </h2>
          {puppies.length > 0 && (
            <p className="mb-6 text-sm text-zinc-500">
              Fotos reais de {seo.h1.toLowerCase()} apresentados pela By Imperio Dog.{" "}
              <span className="font-medium text-zinc-700">
                Consulte as opções atuais pelo WhatsApp.
              </span>
            </p>
          )}

          {puppies.length > 0 ? (
            <ul className="grade-filhotes">
              {puppies.map((puppy) => (
                <li key={puppy.slug}>
                  <StaticPuppyCard
                    {...(puppy as ComponentProps<typeof StaticPuppyCard>)}
                    waMedium="sex_page"
                    waCampaign="filhote_sexo"
                  />
                </li>
              ))}
              <CartaoDeFechamento origem="pagina-sexo" />
            </ul>
          ) : (
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-8 text-center">
              {/* Dizia "No momento não há X disponíveis" — afirmação sobre
                  estoque vinda de uma página que não tem essa informação. Este
                  bloco só aparece quando a vitrine ainda não tem foto
                  publicada deste recorte. */}
              <p className="text-zinc-700">Ainda sem fotos publicadas neste recorte da vitrine.</p>
              <p className="mt-2 text-sm text-zinc-500">Fale com a equipe para conhecer as opções atuais no atendimento.</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
                Falar pelo WhatsApp
              </a>
              <BotaoLigar formato="numero" local="sexo_vazio" className="rounded-xl px-5 py-3 text-sm" />
              </div>
            </div>
          )}
        </section>

        <AvisoDeNinhada className="mt-14" sexo={params.sexo} origem="sexo" />

        {/* FAQ */}
        <section className="mt-20" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="mb-6 text-2xl font-bold text-zinc-900">Perguntas frequentes</h2>
          <dl className="space-y-4">
            {seo.faqs.map((faq) => (
              <div key={faq.question} className="rounded-xl border border-zinc-100 bg-white p-6">
                <dt className="font-semibold text-zinc-900">{faq.question}</dt>
                <dd className="mt-2 text-zinc-600 leading-relaxed">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Other sex */}
        {otherSex && (
          <section className="mt-12" aria-labelledby="other-sex-heading">
            <h2 id="other-sex-heading" className="mb-3 text-sm font-semibold uppercase tracking-widest text-zinc-500">
              Ver também
            </h2>
            <Link
              href={`/filhotes/sexo/${otherSex}`}
              className="inline-flex rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-emerald-500 hover:text-emerald-700"
            >
              {SEX_SEO[otherSex]?.h1 ?? otherSex}
            </Link>
          </section>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/filhotes"
            className="inline-flex min-h-6 items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-emerald-700 hover:underline"
          >
            ← Ver todos os filhotes
          </Link>
        </div>
      </div>
    </>
  );
}
