export type SiteLanguage = "pt-BR" | "en" | "es";
export type InternationalLanguage = Exclude<SiteLanguage, "pt-BR">;

const LANGUAGE_NAMES = { "pt-BR": "Português", en: "English", es: "Español" } as const;
const LANGUAGE_HOME_NAMES = { "pt-BR": "Início em português", en: "English homepage", es: "Inicio en español" } as const;
export const SITE_LANGUAGES = Object.keys(LANGUAGE_NAMES) as SiteLanguage[];

export const INTERNATIONAL_WHATSAPP_MESSAGES = {
  en: "Hello! I found By Imperio Dog online and would like to ask about your Pomeranian puppies.",
  es: "¡Hola! Encontré a By Imperio Dog en Internet y quisiera saber más sobre sus cachorros de Pomerania.",
} as const;

export const LOCALIZED_PAGES = {
  home: { "pt-BR": "/", en: "/en", es: "/es" },
  puppies: { "pt-BR": "/filhotes", en: "/en/puppies", es: "/es/cachorros" },
  contact: { "pt-BR": "/contato", en: "/en/contact", es: "/es/contacto" },
} as const;

export function localizedAlternates(page: keyof typeof LOCALIZED_PAGES, language: SiteLanguage) {
  const paths = LOCALIZED_PAGES[page];
  return {
    canonical: paths[language],
    languages: { ...paths, "x-default": paths["pt-BR"] },
  };
}

export function alternateLanguagePages(pathname: string, language: SiteLanguage) {
  const path = pathname.replace(/\/$/, "") || "/";
  const page = Object.values(LOCALIZED_PAGES).find((entry) => entry[language] === path);
  return SITE_LANGUAGES.filter((target) => target !== language).map((target) => ({
    href: (page ?? LOCALIZED_PAGES.home)[target],
    language: target,
    label: LANGUAGE_NAMES[target],
    homeLabel: page ? undefined : LANGUAGE_HOME_NAMES[target],
  }));
}
