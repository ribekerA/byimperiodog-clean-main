"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

import { SeloDeRegistro } from "@/components/brand/SeloDeRegistro";
import BotaoLigar from "@/components/common/BotaoLigar";
import Festao from "@/components/common/Festao";
import RedesSociais from "@/components/common/RedesSociais";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import {
  BRAND,
  FOUNDING_YEAR, SPITZ_DESDE,
} from "@/domain/config";
import { useWhatsAppLink } from "@/hooks/useWhatsAppLink";
import { openConsentPreferences } from "@/lib/consent";
import { routes } from "@/lib/route";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const NAV_ITEMS = [
  { label: "Início", href: routes.home },
  { label: "Filhotes", href: routes.filhotes },
  { label: "Galeria de vídeos", href: "/galeria" },
  { label: "Guias", href: "/guias" },
  { label: "Blog", href: routes.blog },
  { label: "Processo", href: routes.sobre },
  { label: "Contato", href: routes.contato },
];

// /ninhadas, /spitz-alemao-preto e /spitz-alemao-baby-face estavam no sitemap
// mas nenhuma página do site linkava para elas — zero links internos apontando.
// Para o Google isso é uma página sem nenhum sinal de importância dentro do
// próprio domínio. Entram aqui porque é a lista de páginas da raça.
const RACA_ITEMS = [
  { label: "Spitz Alemão Anão (Lulu da Pomerânia)", href: "/spitz-alemao" },
  { label: "Lulu da Pomerânia", href: "/lulu-da-pomerania" },
  { label: "Pomeranian", href: "/pomeranian" },
  { label: "Filhote de Spitz", href: "/filhote-de-spitz-alemao" },
  { label: "Spitz Alemão (Lulu da Pomerânia) Branco", href: "/spitz-alemao-branco" },
  { label: "Spitz Alemão (Lulu da Pomerânia) Preto", href: "/spitz-alemao-preto" },
  { label: "Spitz Alemão (Lulu da Pomerânia) Baby Face", href: "/spitz-alemao-baby-face" },
  { label: "Ninhadas", href: "/ninhadas" },
  { label: "Como Comprar", href: "/comprar-spitz-anao" },
  { label: "Retirada ou entrega", href: "/blog/spitz-alemao-anao-entrega-brasil" },
];

const SUPPORT_ITEMS = [
  { label: "FAQ do tutor", href: "/faq-do-tutor" },
  { label: "Política de privacidade", href: "/politica-de-privacidade" },
  { label: "Termos de uso", href: "/termos-de-uso" },
  { label: "Política editorial", href: "/politica-editorial" },
];

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const baseWhatsapp = buildWhatsAppLink({
    message: "Olá! Quero falar com a By Imperio Dog sobre disponibilidade de Spitz Alemão Anão (Lulu da Pomerânia).",
    utmSource: "site",
    utmMedium: "footer",
    utmCampaign: "footer_whatsapp",
    utmContent: "footer_cta",
  });
  const whatsapp = useWhatsAppLink(baseWhatsapp);

  return (
    <footer role="contentinfo" className="rp">
      {/* ── Chamada antes do rodapé ─────────────────────────────────────────── */}
      <Festao />
      <div className="rp-chamada">
        {/* No Natal (src/lib/temporada.ts) o CSS troca o par so-fora/so-no-natal. */}
        <p className="rp-sobretitulo">
          <span className="so-fora-do-natal">Pronto para dar o próximo passo?</span>
          <span className="so-no-natal">Neste Natal</span>
        </p>
        <h2 className="rp-titulo">
          <span className="so-fora-do-natal">Cada filhote tem uma família esperando por ele.</span>
          <span className="so-no-natal">Um Lulu da Pomerânia para aquecer o Natal da sua família.</span>
        </h2>
        <svg className="vf-traco" viewBox="0 0 165 14" fill="none" aria-hidden="true">
          <path d="M1 12C45 3 110 1 164 2C110 4 55 7 1 12Z" fill="#d6a748" />
        </svg>
        <p className="rp-convite">
          Conversa sem pressão. Apresento os disponíveis, respondo suas dúvidas e ajudo você a escolher com calma.
        </p>
        {/* O aria-label precisa começar pelo texto visível: por WCAG 2.5.3,
            quem navega por voz fala o que lê na tela. O antigo ("Conversar no
            WhatsApp") não continha "Conversar agora — sem compromisso" e
            quebrava o comando de voz. O "no WhatsApp" fica no fim porque o
            ícone é aria-hidden e nada mais diz para onde o link leva. */}
        <div className="flex flex-wrap items-center justify-center gap-x-3">
        <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          className="rp-cta"
          aria-label="Conversar agora — sem compromisso, no WhatsApp"
        >
          <WhatsAppIcon aria-hidden="true" />
          Conversar agora — sem compromisso
        </a>
        <BotaoLigar formato="numero" local="footer" className="rp-cta" />
        </div>
      </div>

      {/* ── Redes sociais: faixa própria, visível em todas as páginas ─────────── */}
      <section className="rp-redes" aria-labelledby="rp-redes-titulo">
        <h2 id="rp-redes-titulo" className="rp-redes-titulo">Siga a By Imperio Dog nas redes</h2>
        <p className="rp-redes-sub">Filhotes novos, vídeos e bastidores do canil todos os dias.</p>
        <RedesSociais />
      </section>

      {/* ── Corpo do rodapé ─────────────────────────────────────────────────── */}
      <div className="rp-corpo">
        <div className="rp-marca">
          <Link href={routes.home} className="rp-logo">
            <span>
              <span className="rp-logo-nome">By Imperio Dog<sup>®</sup></span>{" "}
              <span className="rp-logo-lema">Sementinhas de Amor</span>
            </span>
          </Link>
          <p>
            Spitz Alemão Anão (Lulu da Pomerânia) — atendimento especializado, acompanhamento veterinário e suporte da criadora depois da entrega.
          </p>
          <address>
            <a href={`mailto:byimperiodog@gmail.com`}><span className="rp-rotulo">E-mail:</span> byimperiodog@gmail.com</a>
            <a href={`tel:${BRAND.contact.phone.replace(/[^\d+]/g, "")}`}><span className="rp-rotulo">Tel. contato:</span> {BRAND.contact.phoneDisplay}</a>
            <a href={whatsapp} target="_blank" rel="noreferrer"><span className="rp-rotulo">WhatsApp:</span> {BRAND.contact.phoneDisplay}</a>
          </address>
          {/* Terceiro e último lugar do selo de registro (SeloDeRegistro). O número
              aparece escrito embaixo do selo desde 25/11/2026, a pedido do usuário. */}
          <figure className="rp-selo">
            <SeloDeRegistro tom="escuro" tamanho={104} />
            <figcaption className="rp-selo-numero">Registro CBKC nº {BRAND.registroCbkc}</figcaption>
          </figure>
          {/* "Perfil no Google" e "Avaliar no Google" saíram em 26/11/2026, a
              pedido do usuário: a home já mostra as avaliações do Google. */}
        </div>

        <nav aria-label="Navegação" className="rp-coluna">
          <h3>Navegação</h3>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Suporte" className="rp-coluna">
          <h3>Suporte</h3>
          <ul>
            {SUPPORT_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <button type="button" onClick={openConsentPreferences}>
                Preferências de cookies
              </button>
            </li>
          </ul>
        </nav>

        <nav aria-label="Sobre a raça" className="rp-coluna rp-coluna-raca">
          <h3>A raça</h3>
          <ul>
            {RACA_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="rp-coluna rp-coluna-criacao">
          <h3>Nosso compromisso</h3>
          <ul className="rp-selos">
            {["Pedigree CBKC nas cores aceitas", "Consulta veterinária e hemograma", "Mentoria pós-venda", `Especialistas desde ${SPITZ_DESDE}`, "Bragança Paulista, SP"].map((item) => (
              <li key={item}>
                <span aria-hidden="true">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Linha final */}
      <div className="rp-final">
        <div>
          <p>&copy; {FOUNDING_YEAR}–{year ?? new Date().getFullYear()} {BRAND.fullName}. Todos os direitos reservados. Registro CBKC nº {BRAND.registroCbkc}.</p>
          {/* Decreto 7.962/2013, art. 2º: razão social e CNPJ em destaque. Endereço físico entra quando houver sede (previsão 2027). */}
          <p>By Imperio Dog LTDA · CNPJ 22.587.478/0001-00 · Bragança Paulista/SP</p>
          <p>Spitz Alemão Anão (Lulu da Pomerânia) — acompanhamento veterinário e suporte direto com a criadora.</p>
        </div>
      </div>
    </footer>
  );
}
