"use client";

import Link from "next/link";

import { BRAND } from "@/domain/config";
import { openConsentPreferences } from "@/lib/consent";
import { LOCALIZED_PAGES, type InternationalLanguage } from "@/lib/site-language";

const COPY = {
  en: {
    location: "Pomeranian breeder in Bragança Paulista, São Paulo, Brazil.",
    puppies: "Puppies",
    contact: "Contact",
    privacy: "Privacy policy (Portuguese)",
    cookies: "Cookie preferences",
  },
  es: {
    location: "Criadero de Pomerania en Bragança Paulista, São Paulo, Brasil.",
    puppies: "Cachorros",
    contact: "Contacto",
    privacy: "Política de privacidad (portugués)",
    cookies: "Preferencias de cookies",
  },
};

export default function InternationalFooter({ language }: { language: InternationalLanguage }) {
  const copy = COPY[language];
  return (
    <footer className="border-t border-amber-200/20 bg-emerald-950 px-5 py-10 text-emerald-50">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6">
        <div>
          <Link href={LOCALIZED_PAGES.home[language]} className="font-semibold">{BRAND.name}</Link>
          <p className="mt-2 text-sm">{copy.location}</p>
        </div>
        <ul className="flex flex-wrap items-start gap-x-5 gap-y-2 text-sm">
          <li><Link href={LOCALIZED_PAGES.puppies[language]} className="underline">{copy.puppies}</Link></li>
          <li><Link href={LOCALIZED_PAGES.contact[language]} className="underline">{copy.contact}</Link></li>
          <li><Link href="/politica-de-privacidade" hrefLang="pt-BR" className="underline">{copy.privacy}</Link></li>
          <li><button type="button" onClick={openConsentPreferences} className="underline">{copy.cookies}</button></li>
        </ul>
      </div>
    </footer>
  );
}
