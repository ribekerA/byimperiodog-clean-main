import type { Metadata } from "next";

import { OG_DEFAULT_IMAGE } from "@/lib/seo";
import { canonical } from "@/lib/seo.core";
import { LOCALIZED_PAGES, localizedAlternates, type InternationalLanguage } from "@/lib/site-language";

const COPY = {
  en: {
    home: { title: "Pomeranian breeder in Brazil", description: "Meet By Imperio Dog, a Pomeranian breeder in Bragança Paulista, São Paulo. Explore puppy photos, prices, and contact options." },
    puppies: { title: "Pomeranian puppies, photos and prices", description: "Explore Pomeranian puppy photos, starting prices in Brazilian reais, and credit card installments. Ask the breeder about current availability." },
    contact: { title: "Contact the breeder", description: "Contact By Imperio Dog on WhatsApp, by phone or email, or through our contact form. Visits in Bragança Paulista are by appointment." },
    photoAlt: "Pomeranians from By Imperio Dog",
    locale: "en_US",
  },
  es: {
    home: { title: "Criadero de Pomerania en Brasil", description: "Conoce By Imperio Dog, un criadero de Pomerania en Bragança Paulista, São Paulo. Consulta fotos de los cachorros, precios y formas de contacto." },
    puppies: { title: "Cachorros de Pomerania, fotos y precios", description: "Explora las fotos de los cachorros de Pomerania, los precios en reales brasileños y las cuotas con tarjeta. Consulta la disponibilidad con la criadora." },
    contact: { title: "Contacta con la criadora", description: "Contacta con By Imperio Dog por WhatsApp, teléfono, correo electrónico o formulario. Visitas con cita previa en Bragança Paulista." },
    photoAlt: "Pomeranias de By Imperio Dog",
    locale: "es_419",
  },
};

export function internationalMetadata(page: keyof typeof LOCALIZED_PAGES, language: InternationalLanguage): Metadata {
  const copy = COPY[language];
  const { title, description } = copy[page];
  return {
    title: { absolute: `${title} | By Imperio Dog` },
    description,
    alternates: localizedAlternates(page, language),
    openGraph: {
      type: "website",
      siteName: "By Imperio Dog",
      title,
      description,
      url: canonical(LOCALIZED_PAGES[page][language]),
      locale: copy.locale,
      images: [{ ...OG_DEFAULT_IMAGE, alt: copy.photoAlt }],
    },
  };
}
