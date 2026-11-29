import Image from "next/image";
import Link from "next/link";

import TrustBar from "@/components/TrustBar";
import { FOUNDING_YEAR } from "@/domain/config";
import { formatarPreco, formatarPrecoEmIngles, PISOS_POR_SEXO } from "@/domain/pricing";
import { LOCALIZED_PAGES, type InternationalLanguage } from "@/lib/site-language";

const COPY = {
  en: {
    title: "Pomeranians raised in Bragança Paulista",
    intro: "Get to know the puppies, compare prices in Brazilian reais, and talk directly with the breeder.",
    photo: "Four Pomeranian puppies with white, orange, black and cream coats",
    puppies: "See the puppies",
    contact: "Contact the breeder",
    priceTitle: "Starting prices by Pix",
    pricePrefix: "From",
    males: "Males",
    females: "Females",
    careTitle: "How we raise our puppies",
    careIntro: "By Imperio Dog has specialized in Pomeranians since",
    care: [
      { title: "Veterinary care", body: "A veterinary check and a complete blood count before pickup or delivery. Vaccinations follow the puppy’s age and veterinary schedule." },
      { title: "Paperwork and reservation", body: "Review the contract before you reserve. Registration is issued according to the terms and timing stated in the contract." },
      { title: "Visits and delivery", body: "Visits in Bragança Paulista are by appointment. We confirm pickup or delivery details and availability with you before reservation." },
    ],
  },
  es: {
    title: "Pomeranias criados en Bragança Paulista",
    intro: "Conoce a los cachorros, compara los precios en reales brasileños y habla directamente con la criadora.",
    photo: "Cuatro cachorros de Pomerania de color blanco, naranja, negro y crema",
    puppies: "Ver cachorros",
    contact: "Contactar con la criadora",
    priceTitle: "Precios desde, con Pix",
    pricePrefix: "Desde",
    males: "Machos",
    females: "Hembras",
    careTitle: "Cómo criamos a nuestros cachorros",
    careIntro: "By Imperio Dog se especializa en Pomeranias desde",
    care: [
      { title: "Atención veterinaria", body: "Consulta veterinaria y hemograma completo antes de la recogida o entrega. La vacunación sigue la edad del cachorro y el calendario veterinario." },
      { title: "Documentación y reserva", body: "Puedes revisar el contrato antes de reservar. El registro se emite según las condiciones y los plazos indicados en el contrato." },
      { title: "Visitas y entrega", body: "Las visitas en Bragança Paulista requieren cita previa. Confirmamos contigo la disponibilidad y los detalles de la recogida o entrega antes de la reserva." },
    ],
  },
};

export default function InternationalHome({ language }: { language: InternationalLanguage }) {
  const copy = COPY[language];
  const formatPrice = language === "en" ? formatarPrecoEmIngles : formatarPreco;

  return (
    <div>
      <section className="faixa-topo faixa-topo-lado overflow-hidden bg-emerald-950 px-5 py-10 sm:py-14">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h1 className="font-bold text-white">{copy.title}</h1>
            <p className="mt-4 text-lg text-emerald-50">{copy.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={LOCALIZED_PAGES.puppies[language]} className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white">{copy.puppies}</Link>
              <Link href={LOCALIZED_PAGES.contact[language]} className="rounded-full border border-emerald-100/50 px-5 py-3 text-sm font-semibold text-white">{copy.contact}</Link>
            </div>
            <TrustBar className="mt-5" variant="dark" language={language} />
          </div>
          <div className="relative mx-auto aspect-[3/2] w-full max-w-xl overflow-hidden rounded-3xl">
            <Image
              src="/images/home/topo-quatro.webp"
              alt={copy.photo}
              fill
              sizes="(min-width: 1200px) 560px, (min-width: 1024px) 46vw, (min-width: 616px) 576px, calc(100vw - 40px)"
              className="object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      <section className="bg-white px-5 pt-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-zinc-900">{copy.priceTitle}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {PISOS_POR_SEXO.map(({ sexo, cents }) => (
              <li key={sexo} className="rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-4">
                <span className="block text-sm font-semibold text-emerald-900">{sexo === "macho" ? copy.males : copy.females}</span>
                <p className="mt-1 text-xl font-semibold text-zinc-900">{copy.pricePrefix} {formatPrice(cents)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white px-5 py-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-zinc-900">{copy.careTitle}</h2>
          <p className="mt-2 text-zinc-600">{copy.careIntro} {FOUNDING_YEAR}.</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {copy.care.map(({ title, body }) => (
              <li key={title} className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                <h3 className="text-lg font-semibold text-zinc-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
