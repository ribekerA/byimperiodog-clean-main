import type { Metadata } from "next";

import ContactPage from "@/components/ContactPage";
import { OG_DEFAULT_IMAGE } from "@/lib/seo";
import { localizedAlternates } from "@/lib/site-language";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://byimperiodog.com.br").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Contato — Fale direto com a criadora",
  description:
    "Fale com a By Imperio Dog pelo WhatsApp, telefone, e-mail ou formulário. Criadora do Spitz Alemão Anão (Lulu da Pomerânia) em Bragança Paulista, SP.",
  alternates: { ...localizedAlternates("contact", "pt-BR"), canonical: `${SITE_URL}/contato` },
  openGraph: {
    images: [OG_DEFAULT_IMAGE],
    type: "website",
    url: `${SITE_URL}/contato`,
    title: "Contato | By Imperio Dog",
    description: "Fale diretamente com a criadora. WhatsApp, telefone, e-mail ou formulário.",
  },
};

export default function ContatoPage() {
  return <ContactPage language="pt-BR" />;
}
