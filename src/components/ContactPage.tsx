import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Music2,
  Phone,
  Pin,
  Youtube,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import Festao from "@/components/common/Festao";
import { WhatsAppIcon as WAIcon } from "@/components/icons/WhatsAppIcon";
import LeadForm from "@/components/LeadForm";
import TrustBar from "@/components/TrustBar";
import ViewEventTracker from "@/components/ViewEventTracker";
import { BRAND, GOOGLE_MAPS_PROFILE_URL, GOOGLE_REVIEWS_URL, SOCIAL_PROFILE_URLS } from "@/domain/config";
import { REGRA_DE_ENTREGA } from "@/domain/public-truth";
import { INTERNATIONAL_WHATSAPP_MESSAGES, LOCALIZED_PAGES, type SiteLanguage } from "@/lib/site-language";
import { BUSINESS_ID, buildFaqPageLD } from "@/lib/structured-data";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://byimperiodog.com.br").replace(/\/$/, "");

// Phone normalization — priority to env vars
const RAW_FULL = (process.env.NEXT_PUBLIC_WA_PHONE || BRAND.contact.whatsapp).replace(/\D/g, "");
const RAW_LOCAL = RAW_FULL.startsWith("55") ? RAW_FULL.slice(2) : RAW_FULL;

function formatDisplayPhone(p: string): string {
  if (p.length < 4) return p;
  const area = p.slice(0, 2);
  const rest = p.slice(2);
  if (rest.length === 9) return `(${area}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
  if (rest.length === 8) return `(${area}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  return `(${area}) ${rest}`;
}

const DISPLAY_PHONE = process.env.NEXT_PUBLIC_WA_DISPLAY || formatDisplayPhone(RAW_LOCAL);
const PHONE_LINK = `tel:${BRAND.contact.phone.replace(/[^\d+]/g, "")}`;
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? BRAND.contact.email;
const SOCIAL_LINKS = [
  { name: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? SOCIAL_PROFILE_URLS.instagram, Icon: Instagram },
  { name: "TikTok", href: SOCIAL_PROFILE_URLS.tiktok, Icon: Music2 },
  { name: "YouTube", href: process.env.NEXT_PUBLIC_YOUTUBE_URL ?? SOCIAL_PROFILE_URLS.youtube, Icon: Youtube },
  { name: "Facebook", href: SOCIAL_PROFILE_URLS.facebook, Icon: Facebook },
  { name: "Pinterest", href: SOCIAL_PROFILE_URLS.pinterest, Icon: Pin },
] as const;

const CONTACT_COPY = {
  "pt-BR": {
    heading: "Fale diretamente pelo WhatsApp ou, se preferir, envie seus dados pelo formulário abaixo.",
    intro: "Tire suas dúvidas e consulte as opções atuais de filhotes.",
    whatsapp: "Falar no WhatsApp",
    call: "Ligar agora",
    formJump: "Ir para o formulário",
    photoAlt: "Família sentada no sofá com um filhote de Spitz Alemão Anão no colo",
    social: "Redes sociais",
    direct: "Atendimento direto",
    phone: "Telefone",
    email: "E-mail",
    location: "Localização",
    visits: "Visitas com horário agendado.",
    map: "Abrir no Google Maps",
    reviews: "Ver avaliações no Google",
    form: "Formulário de contato",
    reply: "Informe seu WhatsApp para receber a resposta.",
    faq: "Perguntas frequentes",
    puppies: "Ver filhotes",
  },
  en: {
    heading: "Talk to the breeder on WhatsApp or send your details using the form below.",
    intro: "Ask a question or find out which puppies are currently available.",
    whatsapp: "Chat on WhatsApp",
    call: "Call now",
    formJump: "Go to the form",
    photoAlt: "Family sitting on a sofa with a Pomeranian puppy on their lap",
    social: "Social media",
    direct: "Contact options",
    phone: "Phone",
    email: "Email",
    location: "Location",
    visits: "Visits by appointment.",
    map: "Open in Google Maps",
    reviews: "Read Google reviews",
    form: "Contact form",
    reply: "Enter your WhatsApp number so we can reply.",
    faq: "Frequently asked questions",
    puppies: "See the puppies",
  },
  es: {
    heading: "Habla con la criadora por WhatsApp o envía tus datos con el formulario de abajo.",
    intro: "Resuelve tus dudas y consulta qué cachorros hay disponibles.",
    whatsapp: "Hablar por WhatsApp",
    call: "Llamar ahora",
    formJump: "Ir al formulario",
    photoAlt: "Familia sentada en un sofá con un cachorro de Pomerania en el regazo",
    social: "Redes sociales",
    direct: "Opciones de contacto",
    phone: "Teléfono",
    email: "Correo electrónico",
    location: "Ubicación",
    visits: "Visitas con cita previa.",
    map: "Abrir en Google Maps",
    reviews: "Leer reseñas en Google",
    form: "Formulario de contacto",
    reply: "Ingresa tu número de WhatsApp para que podamos responderte.",
    faq: "Preguntas frecuentes",
    puppies: "Ver cachorros",
  },
} as const;

const FAQ_PT = [
  {
    q: "Posso visitar o canil presencialmente?",
    a: "Sim. Recebemos visitas com horário agendado com a criadora pelo WhatsApp.",
  },
  {
    q: "Como funciona a retirada ou a entrega?",
    a: REGRA_DE_ENTREGA,
  },
  {
    q: "Como funciona a reserva de um filhote?",
    a: "Depois da nossa conversa, enviamos o contrato digital e combinamos o sinal de reserva. Você lê as condições antes de assinar.",
  },
  {
    q: "É possível ver vídeos e fotos antes de decidir?",
    a: "Sim. Enviamos fotos e vídeos do filhote pelo WhatsApp. A frequência é combinada diretamente com a criadora.",
  },
] as const;

const FAQ_EN = [
  { q: "Can I visit the breeder in person?", a: "Yes. Please arrange your visit with the breeder on WhatsApp." },
  { q: "How does pickup or delivery work?", a: "Pickup or delivery depends on availability. Location, timing, and terms are confirmed before you reserve." },
  { q: "How do I reserve a puppy?", a: "After we talk, we send a digital contract and discuss the deposit. You can read the terms before signing." },
  { q: "Can I see photos and videos before deciding?", a: "Yes. We can send photos and videos of the puppy on WhatsApp. Ask the breeder about timing." },
] as const;

const FAQ_ES = [
  { q: "¿Puedo visitar el criadero en persona?", a: "Sí. Coordina tu visita con la criadora por WhatsApp." },
  { q: "¿Cómo funciona la recogida o la entrega?", a: "La recogida o la entrega dependen de la disponibilidad. El lugar, el plazo y las condiciones se acuerdan antes de reservar." },
  { q: "¿Cómo reservo un cachorro?", a: "Después de hablar, te enviamos el contrato digital y acordamos el depósito de la reserva. Puedes leer las condiciones antes de firmar." },
  { q: "¿Puedo ver fotos y vídeos antes de decidir?", a: "Sí. Podemos enviarte fotos y vídeos del cachorro por WhatsApp. Consulta con la criadora cuándo puede enviarlos." },
] as const;

export default function ContactPage({ language }: { language: SiteLanguage }) {
  const inPortuguese = language === "pt-BR";
  const copy = CONTACT_COPY[language];
  const faqItems = { "pt-BR": FAQ_PT, en: FAQ_EN, es: FAQ_ES }[language];
  const path = LOCALIZED_PAGES.contact[language];
  const contactLabel = { "pt-BR": "Contato", en: "Contact", es: "Contacto" }[language];
  const homeLabel = { "pt-BR": "Início", en: "Home", es: "Inicio" }[language];
  const waMainLink = buildWhatsAppLink({
    message: inPortuguese ? "Olá! Vim do site By Imperio Dog e gostaria de saber sobre as opções atuais." : INTERNATIONAL_WHATSAPP_MESSAGES[language],
    utmSource: "contato",
    utmCampaign: "contato-hero",
  });

  // Era um segundo Organization, sem @id e com outro formato de telefone,
  // concorrendo com o LocalBusiness único (#business) que o layout emite em
  // toda página. Desde 17/11/2026 a página só se declara ContactPage e aponta
  // para esse nó, onde ficam telefone e e-mail.
  const contactPageLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}${path}#webpage`,
    inLanguage: language,
    url: `${SITE_URL}${path}`,
    name: `${contactLabel} — ${BRAND.fullName}`,
    about: { "@id": BUSINESS_ID },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeLabel, item: `${SITE_URL}${LOCALIZED_PAGES.home[language]}` },
      { "@type": "ListItem", position: 2, name: contactLabel, item: `${SITE_URL}${path}` },
    ],
  };

  return (
    <div>
      <script id="ld-contactpage-contato" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageLd) }} />
      <script id="ld-faq-contato" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqPageLD(path, faqItems.map(({ q, a }) => ({ question: q, answer: a })), language)) }} />
      <script id="ld-breadcrumb-contato" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <ViewEventTracker tipo="contato" />

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="faixa-topo faixa-topo-lado relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-zinc-900 px-5 py-10 sm:py-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 25% 60%, #059669 0%, transparent 55%), radial-gradient(ellipse at 75% 30%, #065f46 0%, transparent 55%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-xl items-center gap-7 lg:max-w-6xl lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <h1 className="font-bold tracking-tight text-white" style={{ fontSize: "clamp(25px, 4.4vw, 40px)" }}>
              {copy.heading}
            </h1>
            <p className="mt-5 text-lg text-zinc-300">
              {copy.intro}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              <a
                href={waMainLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 transition px-5 py-3.5 text-sm font-bold text-white shadow-xl"
              >
                <WAIcon size={20} aria-hidden />
                {copy.whatsapp}
              </a>
              <a
                href={PHONE_LINK}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-600 px-5 py-3.5 text-sm font-semibold text-zinc-300 transition hover:border-emerald-500 hover:text-white"
              >
                <Phone className="h-4 w-4" aria-hidden />
                {copy.call}
              </a>
              <a
                href="#formulario-contato"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-600 hover:border-emerald-500 transition px-5 py-3.5 text-sm font-semibold text-zinc-300 hover:text-white"
              >
                <ArrowDown className="h-4 w-4" aria-hidden />
                {copy.formJump}
              </a>
            </div>
            <TrustBar className="mt-6" variant="dark" language={language} />
          </div>
          <figure className="min-w-0">
            <Image
              src="/images/contato/familia-com-spitz.webp"
              alt={copy.photoAlt}
              width={1200}
              height={800}
              sizes="(min-width: 1192px) 530px, (min-width: 1024px) 45vw, (min-width: 616px) 576px, calc(100vw - 40px)"
              loading="eager"
              fetchPriority="high"
              className="h-auto w-full rounded-3xl border border-amber-200/40"
            />
          </figure>
        </div>
      </section>

      <Festao />
      <section aria-labelledby="redes-sociais-titulo" className="bg-white px-5 pt-8 sm:pt-12">
        <div className="mx-auto max-w-6xl rounded-3xl border border-emerald-100 bg-emerald-50 p-4 sm:p-6">
          <h2 id="redes-sociais-titulo" className="text-xl font-bold text-zinc-900">
            {copy.social}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-5 md:gap-3">
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <li key={name} className="min-w-0 last:col-span-2 md:last:col-span-1">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-1.5 rounded-xl border border-emerald-100 bg-white px-2 py-2 text-sm font-semibold text-zinc-900 transition hover:border-emerald-500 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:gap-2.5 lg:px-4"
                >
                  <Icon className="h-4 w-4 shrink-0 text-emerald-700 lg:h-5 lg:w-5" aria-hidden />
                  <span>{name}</span>
                  <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="bg-white px-5 py-8 sm:py-12">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <section aria-labelledby="atendimento-titulo" className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
              <h2 id="atendimento-titulo" className="text-lg font-bold text-zinc-900">
                {copy.direct}
              </h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={waMainLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1 text-zinc-900 hover:bg-white focus-visible:outline-2 focus-visible:outline-emerald-700"
                  >
                    <WAIcon size={20} className="shrink-0 text-emerald-700" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold">WhatsApp</span>
                      <span className="block text-sm text-zinc-600">{DISPLAY_PHONE}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={PHONE_LINK}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1 text-zinc-900 hover:bg-white focus-visible:outline-2 focus-visible:outline-emerald-700"
                  >
                    <Phone className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold">{copy.phone}</span>
                      <span className="block text-sm text-zinc-600">{inPortuguese ? BRAND.contact.phoneDisplay : BRAND.contact.phone}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1 text-zinc-900 hover:bg-white focus-visible:outline-2 focus-visible:outline-emerald-700"
                  >
                    <Mail className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{copy.email}</span>
                      <span className="block text-sm text-zinc-600 [overflow-wrap:anywhere]">{EMAIL}</span>
                    </span>
                  </a>
                </li>
              </ul>
            </section>

            <section aria-labelledby="localizacao-titulo" className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
              <h2 id="localizacao-titulo" className="flex items-center gap-2 text-lg font-bold text-zinc-900">
                <MapPin className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
                {copy.location}
              </h2>
              <p className="mt-3 text-sm font-semibold text-zinc-900">
                {BRAND.headquarters.city}, {BRAND.headquarters.state}
              </p>
              <p className="mt-1 text-sm text-zinc-600">{copy.visits}</p>
              <ul className="mt-2">
                <li>
                  <a
                    href={GOOGLE_MAPS_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    {copy.map}
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                  </a>
                </li>
                <li>
                  <a
                    href={GOOGLE_REVIEWS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    {copy.reviews}
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                  </a>
                </li>
              </ul>
            </section>
          </div>

          <section id="formulario-contato" aria-labelledby="formulario-titulo" tabIndex={-1} className="min-w-0 scroll-mt-28">
            <h2 id="formulario-titulo" className="text-2xl font-bold text-zinc-900">
              {copy.form}
            </h2>
            <p className="mt-2 text-zinc-600">
              {copy.reply}
            </p>
            <div className="mt-5">
              <LeadForm language={language} />
            </div>
          </section>
        </div>
      </div>

      {/* ── FAQ accordion ────────────────────────────────────────────────────── */}
      <section className="bg-zinc-50 px-5 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center text-2xl font-bold text-zinc-900 sm:text-3xl">
            {copy.faq}
          </h2>
          <div className="space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-zinc-200 bg-white px-6 py-4 open:border-emerald-200 transition"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 marker:hidden list-none">
                  <span>{item.q}</span>
                  <span className="shrink-0 rounded-full border border-zinc-200 p-1 text-zinc-500 group-open:border-emerald-300 group-open:text-emerald-600 transition">
                    <svg className="h-3.5 w-3.5 group-open:rotate-45 transition-transform duration-200" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                      <path d="M7 1v12M1 7h12" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-3 text-sm text-zinc-500 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
          <Link
            href={LOCALIZED_PAGES.puppies[language]}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            {copy.puppies}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
