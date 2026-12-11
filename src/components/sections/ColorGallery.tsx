import Image from "next/image";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { type CorDivulgada } from "@/domain/pricing";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const LINK_WHATSAPP_CORES = buildWhatsAppLink({
  message: "Olá! Vi as cores do Spitz Alemão Anão (Lulu da Pomerânia) no site e quero receber fotos e vídeos dos filhotes.",
  utmSource: "site",
  utmMedium: "home_cores",
  utmCampaign: "cores_cta",
});

// Galeria de cores (11/12/2026): imagens ilustrativas da pelagem, feitas com IA.
// As fotos reais dos filhotes ficam só na vitrine.
const COLORS = [
  {
    slug: "particolor", cor: "particolor", label: "Particolor",
    tagline: "Chocolate e branco",
    image: "/images/cores/lulu-particolor.webp",
    glowColor: "rgba(123,63,0,0.18)",
  },
  {
    slug: "chocolate", cor: "chocolate", label: "Chocolate",
    tagline: "Marrom intenso e uniforme",
    image: "/images/cores/lulu-chocolate.webp",
    glowColor: "rgba(123,63,0,0.18)",
  },
  {
    slug: "merle", cor: "merle", label: "Merle",
    tagline: "Pelagem mesclada, olhos claros",
    image: "/images/cores/lulu-merle.webp",
    glowColor: "rgba(100,116,139,0.18)",
  },
  {
    slug: "laranja",
    cor: "laranja",
    label: "Laranja",
    tagline: "A cor icônica da raça",
    image: "/images/cores/lulu-laranja.webp",
    glowColor: "rgba(249,115,22,0.18)",
  },
  {
    slug: "creme",
    cor: "creme",
    label: "Creme",
    tagline: "Pelagem cor de marfim",
    image: "/images/cores/lulu-creme.webp",
    glowColor: "rgba(243,181,98,0.18)",
  },
  {
    slug: "preto",
    cor: "preto",
    label: "Preto",
    tagline: "Pelagem preta uniforme",
    image: "/images/cores/lulu-preto.webp",
    glowColor: "rgba(161,161,170,0.12)",
  },
  {
    slug: "branco",
    cor: "branco",
    label: "Branco",
    tagline: "Pelagem branca e uniforme",
    image: "/images/cores/lulu-branco.webp",
    glowColor: "rgba(255,255,255,0.20)",
  },
] as const satisfies readonly { cor: CorDivulgada; [k: string]: unknown }[];

export default function ColorGallery() {
  return (
    <section className="bg-zinc-950 py-20 sm:py-28 overflow-hidden" aria-labelledby="colors-heading">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Header */}
        <div className="mx-auto mb-12 max-w-5xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
            Cores da raça
          </p>
          {/* Esta galeria e o chat de qualificação ficam a uma seção de
              distância na home e usavam o MESMO h2, palavra por palavra. Duas
              seções diferentes com o mesmo título confundem quem lê e quem
              indexa. Aqui o título passa a dizer o que a seção é: as cores. */}
          <h2 id="colors-heading" className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            As cores do Spitz Alemão Anão (Lulu da Pomerânia)
          </h2>
          <p className="mx-auto mt-4 max-w-4xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
            Ilustrações para você conhecer cada pelagem do Lulu da Pomerânia. Clique na cor para entender como ela é e ver as fotos reais dos filhotes.
          </p>
        </div>

        {/* Grid de cores — cada card com delay individual */}
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {/* Cartão "Todas as cores" (11/12/2026): completa a grade de 4 colunas
              e leva à vitrine inteira. Fica em primeiro lugar, a pedido. */}
          <li>
            <Link
              href="/filhotes"
              className="group relative block overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-amber-300/40 transition-all duration-300 hover:ring-emerald-500/60 hover:scale-[1.03]"
              style={{ boxShadow: "0 8px 40px rgba(232,197,111,0.18)" }}
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src="/images/blog/cores-spitz-alemao-anao-qual-mais-cara-1.webp"
                  alt="Ilustração de três filhotes de Spitz Alemão Anão (Lulu da Pomerânia): laranja, creme e preto"
                  fill
                  sizes="(max-width: 1024px) calc(50vw - 28px), 231px"
                  className="object-cover object-[50%_35%] transition duration-500 group-hover:scale-108"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 35%, rgba(0,0,0,0.90) 100%)" }}
                  aria-hidden="true"
                />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/55">Laranja, creme, preto e mais</p>
                <p className="mt-0.5 text-lg font-bold text-white">Todas as cores</p>
                <p className="mt-0.5 text-xs font-semibold text-amber-200/90">Todos os filhotes em um só lugar</p>
                <span className="cores-cta mt-2.5">
                  Ver vitrine <span aria-hidden="true">→</span>
                </span>
              </div>
              <div
                className="absolute right-3 top-3 hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                →
              </div>
            </Link>
          </li>
          {COLORS.map((cor) => (
            <li key={cor.slug}>
              <Link
                href={`/filhotes/cor/${cor.slug}`}
                className="group relative block overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-white/5 transition-all duration-300 hover:ring-emerald-500/60 hover:scale-[1.03]"
                style={{ boxShadow: `0 8px 40px ${cor.glowColor}` }}
              >
                {/* Imagem */}
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src={cor.image}
                    alt={`Ilustração de filhote de Spitz Alemão Anão (Lulu da Pomerânia) ${cor.label.toLowerCase()}`}
                    fill
                    sizes="(max-width: 1024px) calc(50vw - 28px), 231px"
                    className="object-cover transition duration-500 group-hover:scale-108"
                  />
                  {/* Gradiente */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: "linear-gradient(to bottom, rgba(0,0,0,0) 35%, rgba(0,0,0,0.90) 100%)",
                    }}
                    aria-hidden="true"
                  />
                  {/* O selo saiu em 26/08/2026 com os campos `badge` e
                      `badgeClass`. Ele dizia "Disponível" em três cores,
                      "Disponibilidade limitada" no creme e "Ninhadas
                      esporádicas" no preto — estoque e escassez declarados na
                      home, sobre fotos que ficam publicadas para sempre. O card
                      já mostra a tagline da pelagem e o valor de partida; o
                      selo só acrescentava a parte que não era verdade. */}
                </div>

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/55">{cor.tagline}</p>
                  <p className="mt-0.5 text-lg font-bold text-white">{cor.label}</p>
                  {/* 11/12/2026, a pedido da responsável: sem preço sobre
                      ilustração. Preço só aparece nos filhotes reais. */}
                  <p className="mt-0.5 text-xs font-semibold text-amber-200/90">Ilustração da cor</p>
                  <span className="cores-cta mt-2.5">
                    Conhecer a cor <span aria-hidden="true">→</span>
                  </span>
                </div>

                {/* Seta — aparece no hover (desktop only: touch devices don't hover) */}
                <div
                  className="absolute right-3 top-3 hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {/* Chamada final (11/12/2026): quem chegou até aqui já escolheu uma cor
            ou está em dúvida. Um passo só, sem formulário: pedir fotos e vídeos
            no WhatsApp ou ligar. */}
        <div className="cores-chamada mt-12">
          <p className="cores-chamada-titulo">Ficou em dúvida entre duas cores?</p>
          <p className="cores-chamada-texto">
            Peça fotos e vídeos atuais dos filhotes direto no WhatsApp da criadora. Sem compromisso.
          </p>
          <div className="cores-chamada-botoes">
            <a href={LINK_WHATSAPP_CORES} target="_blank" rel="noopener noreferrer" className="cores-chamada-wa">
              <WhatsAppIcon size={22} aria-hidden="true" />
              Quero ver fotos e vídeos
            </a>
            <a href="tel:+5511968633239" className="cores-chamada-tel">
              Ligar (11) 96863-3239
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
