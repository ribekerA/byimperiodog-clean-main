import Image from "next/image";
import Link from "next/link";

import { SimuladorDeParcelas } from "@/components/catalog/SimuladorDeParcelas";
import BotaoLigar from "@/components/common/BotaoLigar";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { puppiesPublicados } from "@/content/puppies-static";
import { BRAND } from "@/domain/config";
import { formatarPreco, formatarPrecoEmIngles } from "@/domain/pricing";
import { capaDoCartao, focoDaFoto } from "@/lib/photo-focus";
import { LOCALIZED_PAGES, type InternationalLanguage } from "@/lib/site-language";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const COPY = {
  en: {
    title: "Pomeranian puppies",
    intro: "Browse photos by coat color and sex. Ask the breeder to confirm current availability and reservation terms.",
    contact: "Contact the breeder",
    profile: "View puppy profile (Portuguese)",
    ask: "Ask on WhatsApp",
    pricePrefix: "From",
    priceSuffix: "by Pix",
    whatsapp: "Hello! I would like to ask about this puppy:",
    male: "Male",
    female: "Female",
    chocolateTan: "Chocolate and tan",
    colors: { particolor: "Particolor", laranja: "Orange", creme: "Cream", preto: "Black", branco: "White", chocolate: "Chocolate", merle: "Merle" },
  },
  es: {
    title: "Cachorros de Pomerania",
    intro: "Explora las fotos por color y sexo. Confirma con la criadora la disponibilidad y las condiciones de reserva.",
    contact: "Contactar con la criadora",
    profile: "Ver ficha del cachorro (portugués)",
    ask: "Consultar por WhatsApp",
    pricePrefix: "Desde",
    priceSuffix: "con Pix",
    whatsapp: "¡Hola! Quisiera consultar por este cachorro:",
    male: "Macho",
    female: "Hembra",
    chocolateTan: "Chocolate y fuego",
    colors: { particolor: "Particolor", laranja: "Naranja", creme: "Crema", preto: "Negro", branco: "Blanco", chocolate: "Chocolate", merle: "Merle" },
  },
};

export default function InternationalPuppies({ language }: { language: InternationalLanguage }) {
  const copy = COPY[language];
  const formatPrice = language === "en" ? formatarPrecoEmIngles : formatarPreco;
  return (
    <div>
      <section className="faixa-topo overflow-hidden bg-emerald-950 px-5 py-10">
        <h1 className="font-bold text-white">{copy.title}</h1>
        <p className="mt-4 text-lg text-emerald-50">{copy.intro}</p>
        <Link href={LOCALIZED_PAGES.contact[language]} className="mt-5 inline-flex rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white">
          {copy.contact}
        </Link>
      </section>
      <div className="bg-white px-5 py-8 sm:py-12">
        <ul className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3 sb-sm2 sb-lg3">
          {puppiesPublicados.map((puppy) => {
            const colors: Readonly<Record<string, string>> = copy.colors;
            const coat = puppy.slug.includes("chocotan") ? copy.chocolateTan : colors[puppy.color] ?? puppy.color;
            const sex = puppy.sex === "female" ? copy.female : copy.male;
            const title = language === "en" ? `${coat} Pomeranian · ${sex}` : `Pomerania ${coat.toLowerCase()} · ${sex}`;
            const source = puppy.images[0];
            const cover = capaDoCartao(source);
            const profile = `/filhotes/${puppy.slug}`;
            const whatsapp = buildWhatsAppLink({
              message: `${copy.whatsapp} ${BRAND.urls.site}${profile}`,
              utmSource: "site",
              utmMedium: "international_catalog",
              utmCampaign: `puppies_${language}`,
              utmContent: puppy.slug,
            });
            return (
              <li key={puppy.slug} className="overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50">
                <div className="relative aspect-square">
                  <Image
                    src={cover ?? source}
                    alt={title}
                    fill
                    sizes="(min-width: 1200px) 370px, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, calc(100vw - 40px)"
                    className="object-cover"
                    style={{ objectPosition: cover ? undefined : focoDaFoto(source) }}
                  />
                </div>
                <div className="space-y-2 p-4">
                  <h2 className="text-lg font-bold text-zinc-900">{title}</h2>
                  <p className="text-sm text-zinc-700">{copy.pricePrefix} <strong>{formatPrice(puppy.priceCents)}</strong> {copy.priceSuffix}</p>
                  <SimuladorDeParcelas priceCents={puppy.priceCents} rotulo={title} language={language} />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2">
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-wa-placement="international_catalog" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white">
                      <WhatsAppIcon size={16} aria-hidden="true" />
                      {copy.ask}
                    </a>
                    <BotaoLigar formato="numero" language={language} local="international_catalog" className="min-h-11 rounded-full px-4 text-sm" />
                    <a href={profile} hrefLang="pt-BR" className="inline-flex min-h-11 items-center text-sm font-semibold text-emerald-900 underline underline-offset-2">
                      {copy.profile}
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
