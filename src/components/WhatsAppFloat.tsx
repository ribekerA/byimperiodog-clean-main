"use client";

/**
 * WhatsAppFloat — Botão fixo de WhatsApp.
 *
 * • Visível nas páginas públicas, exceto /admin e a página de cada filhote (que tem CTA fixo próprio)
 * • Aparece após 3 s para não prejudicar CLS
 * • Mensagem automática personalizada conforme a rota atual
 * • NÃO mede nada por conta própria: quem registra o clique é o ouvinte
 *   delegado <WhatsAppClickTracker />, como `whatsapp_click` (ver abaixo)
 * • Some ao sobrepor elementos marcados com [data-wa-safe-zone]
 * • Respeita prefers-reduced-motion
 * • Touch target mínimo 48×48 px (WCAG 2.5.5)
 */

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import BotaoLigar from "@/components/common/BotaoLigar";
import { useWhatsAppLink } from "@/hooks/useWhatsAppLink";
import { INTERNATIONAL_WHATSAPP_MESSAGES, type SiteLanguage } from "@/lib/site-language";
import { rotuloDaPagina, textoComOrigem } from "@/lib/whatsapp-ref";

const WA_PHONE = process.env.NEXT_PUBLIC_WA_PHONE?.replace(/\D/g, "") ?? "5511968633239";

// Mensagem contextual por rota
function resolveMessage(pathname: string): string {
  if (pathname.startsWith("/filhotes/cor/creme"))
    return "Olá! Vi o Spitz Alemão Anão (Lulu da Pomerânia) Creme no site da By Imperio Dog e gostaria de saber disponibilidade.";
  if (pathname.startsWith("/filhotes/cor/preto") || pathname.startsWith("/spitz-alemao-preto"))
    return "Olá! Vi o Spitz Alemão Anão (Lulu da Pomerânia) Preto no site da By Imperio Dog e gostaria de saber disponibilidade.";
  if (pathname.startsWith("/filhotes/cor/laranja"))
    return "Olá! Vi o Spitz Alemão Anão (Lulu da Pomerânia) Laranja no site da By Imperio Dog e gostaria de saber disponibilidade.";
  if (pathname.startsWith("/filhotes/cor/particolor"))
    return "Olá! Vi o Spitz Alemão Anão (Lulu da Pomerânia) Particolor no site da By Imperio Dog e gostaria de saber disponibilidade.";
  if (pathname.startsWith("/filhotes/cor/chocolate"))
    return "Olá! Vi o Spitz Alemão Anão (Lulu da Pomerânia) Chocolate no site da By Imperio Dog e gostaria de saber disponibilidade.";
  if (pathname.startsWith("/filhotes/cor/merle"))
    return "Olá! Vi o Spitz Alemão Anão (Lulu da Pomerânia) Merle no site da By Imperio Dog e gostaria de saber disponibilidade.";
  if (pathname.startsWith("/filhotes/sexo/femea"))
    return "Olá! Tenho interesse em uma fêmea de Spitz Alemão Anão (Lulu da Pomerânia). Pode me informar disponibilidade?";
  if (pathname.startsWith("/filhotes/sexo/macho"))
    return "Olá! Tenho interesse em um macho de Spitz Alemão Anão (Lulu da Pomerânia). Pode me informar disponibilidade?";
  if (pathname.startsWith("/filhotes/") && pathname !== "/filhotes")
    return "Olá! Vi um filhote no catálogo da By Imperio Dog e gostaria de mais informações.";
  if (pathname === "/filhotes")
    return "Olá! Estou vendo o catálogo da By Imperio Dog e gostaria de saber disponibilidade de filhotes.";
  if (pathname.startsWith("/preco-spitz-anao"))
    return "Olá! Vi os filhotes no site da By Imperio Dog e gostaria de confirmar disponibilidade e valor.";
  if (pathname.startsWith("/comprar-spitz-anao"))
    return "Olá! Estou interessado em comprar um Spitz Alemão Anão (Lulu da Pomerânia) da By Imperio Dog. Pode me ajudar?";
  if (pathname.startsWith("/criador-spitz-confiavel"))
    return "Olá! Vi o perfil da By Imperio Dog e gostaria de conhecer melhor o canil e os filhotes.";
  if (pathname.startsWith("/spitz-alemao-baby-face"))
    return "Olá! Vi sobre o Spitz Alemão (Lulu da Pomerânia) Baby Face no site da By Imperio Dog. Pode me passar mais informações?";
  if (pathname.startsWith("/blog"))
    return "Olá! Li um artigo no blog da By Imperio Dog e gostaria de saber mais sobre os filhotes.";
  // default
  return "Olá! Vim pelo site da By Imperio Dog e gostaria de informações sobre o Spitz Alemão Anão (Lulu da Pomerânia).";
}

/**
 * Este botão NÃO mede nada por conta própria.
 *
 * Existia aqui um `fireEvent("lead_whatsapp", …)` que mandava GA4, dataLayer e
 * Meta. Quando o <WhatsAppClickTracker /> passou a reconhecer este botão pelo
 * `data-wa-cta`, o mesmo toque virou dois eventos com nomes diferentes:
 * `whatsapp_click` (do ouvinte delegado) e `lead_whatsapp` (daqui) — e, no
 * Meta, `Contact` e `lead_whatsapp` juntos. Quem marcasse os dois como
 * conversão contaria uma pessoa como duas.
 *
 * O nome antigo também dizia o que não aconteceu: tocar no botão é clique,
 * não lead qualificado. `whatsapp_click` carrega mais informação (placement,
 * contexto de campanha, slug do filhote) e é o nome único do site inteiro.
 *
 * Não reintroduza medição neste arquivo.
 */

// Só a página de um filhote tem CTA fixo próprio (PuppyStickyFloatingCTA no
// celular); ali o botão global colidiria com ele. A vitrine e as listas por
// cor, sexo e estado ficavam sem nenhum WhatsApp na primeira tela do celular
// (auditoria de 17/11/2026), então voltam a mostrar o botão.
const LISTAS_DA_VITRINE = new Set(["cor", "sexo", "cidade", "sao-paulo", "minas-gerais", "rio-de-janeiro"]);

function hasOwnWhatsAppCta(pathname: string): boolean {
  const partes = pathname.split("/").filter(Boolean);
  if (partes[0] !== "filhotes" || partes.length < 2) return false;
  return !LISTAS_DA_VITRINE.has(partes[1]);
}

export function WhatsAppFloat({ language = "pt-BR" }: { language?: SiteLanguage }) {
  const pathname = usePathname() ?? "/";
  const [visible, setVisible] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [overlapping, setOverlapping] = useState(false);
  const firstPulse = useRef(false);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafPending = useRef(false);
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const whatsappUrl = useWhatsAppLink(
    `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(textoComOrigem(language === "pt-BR" ? resolveMessage(pathname) : INTERNATIONAL_WHATSAPP_MESSAGES[language], `botão flutuante · pág. ${rotuloDaPagina(pathname)}`))}`,
  );

  // Aparece após 3 s — não perturba CLS / LCP
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(t);
  }, []);

  // Esconde durante o scroll ativo para não cobrir texto/botões — reaparece ~500ms após parar
  useEffect(() => {
    const onScroll = () => {
      setScrolling(true);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => setScrolling(false), 500);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, []);

  // Some se o botão for sobrepor um elemento marcado como zona segura
  // (ex.: grid de benefícios da home) — evita cobrir texto/CTAs abaixo dele.
  useEffect(() => {
    const BUTTON_SIZE = 56;
    const ALTURA_DOS_DOIS = 56 + 12 + 48; // WhatsApp + espaço + Ligar (empilhados)
    const MARGIN = 20;
    const BUFFER = 12;

    const checkOverlap = () => {
      rafPending.current = false;
      const zones = document.querySelectorAll("[data-wa-safe-zone]");
      if (zones.length === 0) {
        setOverlapping(false);
        return;
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Mede o botão de verdade quando ele já está na tela: com o banner de
      // cookies aberto ele sobe a altura do banner (bottom-safe), e a conta
      // fixa pelo rodapé da janela olhava para o lugar errado.
      const real = buttonRef.current?.getBoundingClientRect();
      const btn = real
        ? { left: real.left - BUFFER, right: real.right + BUFFER, top: real.top - BUFFER, bottom: real.bottom + BUFFER }
        : {
            left: vw - MARGIN - BUTTON_SIZE - BUFFER,
            right: vw,
            top: vh - MARGIN - ALTURA_DOS_DOIS - BUFFER,
            bottom: vh,
          };
      let hit = false;
      zones.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.right > btn.left && r.left < btn.right && r.bottom > btn.top && r.top < btn.bottom) {
          hit = true;
        }
      });
      setOverlapping(hit);
    };

    const onScrollOrResize = () => {
      if (rafPending.current) return;
      rafPending.current = true;
      requestAnimationFrame(checkOverlap);
    };

    // A primeira medicao roda fora do caminho critico: sincrona aqui ela
    // forcava layout durante a hidratacao (31,6 ms + 29,8 ms no trace do
    // Lighthouse, os dois antes da primeira pintura). O botao so aparece
    // depois de rolar, entao medir alguns quadros mais tarde nao muda nada
    // do que a pessoa ve.
    const ocioso: (cb: () => void) => number =
      typeof window.requestIdleCallback === "function"
        ? (cb) => window.requestIdleCallback(cb, { timeout: 1000 })
        : (cb) => window.setTimeout(cb, 200);
    const cancelaOcioso: (id: number) => void =
      typeof window.cancelIdleCallback === "function"
        ? (id) => window.cancelIdleCallback(id)
        : (id) => window.clearTimeout(id);
    const idPrimeiraMedida = ocioso(checkOverlap);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      cancelaOcioso(idPrimeiraMedida);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [pathname, visible]);

  // Pulsa suavemente uma vez após 8 s para chamar atenção
  useEffect(() => {
    if (!visible || firstPulse.current) return;
    const t = setTimeout(() => {
      firstPulse.current = true;
      setPulse(true);
      setTimeout(() => setPulse(false), 1500);
    }, 8000);
    return () => clearTimeout(t);
  }, [visible]);

  const handleClick = useCallback(() => {
    // Um toque, um evento — e o evento sai do <WhatsAppClickTracker />, que
    // reconhece este botão pelo `data-wa-cta`. Ver o comentário sobre medição
    // no topo do arquivo antes de acrescentar qualquer disparo aqui.
    // Sem pedido de avaliação aqui: quem clica ainda não comprou, e o Google
    // só aceita avaliação de quem foi cliente. O pedido vai pelo WhatsApp,
    // depois da entrega do filhote.
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }, [whatsappUrl]);

  if (!visible || hasOwnWhatsAppCta(pathname)) return null;

  const hidden = scrolling || overlapping;

  return (
    <>
    {/* Único CTA de WhatsApp que não é <a href>: abre por window.open, então
        não tem href para o ouvinte delegado casar. data-wa-cta é o que o
        coloca no mesmo caminho de medição dos outros — sem onClick de
        tracking aqui, que seria o segundo caminho para o mesmo clique. */}
    {/* WhatsApp em cima e Ligar embaixo, na vertical (pedido de 09/12/2026); some junto
        com ele: o grupo inteiro é o que se mede contra as zonas seguras. */}
    <div
      ref={buttonRef}
      className={[
        "fixed bottom-safe right-5 z-[9998] flex flex-col items-center gap-3 transition-all duration-200",
        hidden
          ? "opacity-0 pointer-events-none translate-y-2 motion-reduce:transition-none"
          : "opacity-100 pointer-events-auto translate-y-0",
      ].join(" ")}
    >
    <button
      type="button"
      onClick={handleClick}
      aria-label={{ "pt-BR": "Falar no WhatsApp com a criadora", en: "Chat with the breeder on WhatsApp", es: "Hablar con la criadora por WhatsApp" }[language]}
      data-wa-cta="true"
      data-wa-placement="floating_button"
      className={[
        // Position — bottom-safe soma env(safe-area-inset-bottom) (Dynamic Island /
        // home bar do iOS) com --consent-banner-height, senão o banner de cookies
        // cobre este botão inteiro no celular. z-9998 fica abaixo do banner de
        // propósito: quem tem de sair da frente é o botão, não o consentimento.
        // Size — 56×56 (WCAG touch target)
        "flex h-14 w-14 items-center justify-center rounded-full",
        // Colour — o verde claro é o que as pessoas reconhecem como WhatsApp, mas o
        // ícone branco sobre ele dá 1,98:1. A borda escura de 2 px separa o botão
        // de qualquer fundo (auditoria ui-styling de 17/11/2026, opção A).
        "bg-[#25D366] text-white shadow-xl ring-2 ring-[#0f5132]",
        // Hover (apenas em dispositivos que fazem hover de verdade)
        "transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40",
        // Desktop hover
        "hover:scale-110 hover:brightness-105",
        // Press feedback universal (touch + mouse)
        "active:scale-95 active:brightness-95",
        // Pulse animation
        pulse ? "animate-wa-pulse" : "",
      ].filter(Boolean).join(" ")}
    >
      {/* WhatsApp SVG (inline para zero‐dependency, optimised path) */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        width={28}
        height={28}
        aria-hidden="true"
      >
        <path d="M12.001 2C6.478 2 2 6.478 2 12c0 1.85.503 3.58 1.376 5.063L2 22l5.09-1.356A9.94 9.94 0 0 0 12.001 22C17.523 22 22 17.522 22 12S17.523 2 12.001 2Zm0 18.182a8.156 8.156 0 0 1-4.165-1.14l-.298-.178-3.02.804.817-2.96-.194-.305A8.167 8.167 0 0 1 3.82 12c0-4.51 3.67-8.182 8.182-8.182C16.512 3.818 20.182 7.49 20.182 12S16.512 20.182 12 20.182Zm4.49-6.12c-.247-.123-1.456-.72-1.682-.8-.226-.083-.39-.123-.556.122-.165.247-.638.8-.782.966-.144.164-.288.184-.534.06-.248-.123-1.046-.386-1.993-1.228-.737-.655-1.236-1.466-1.38-1.713-.145-.247-.016-.38.108-.503.11-.11.247-.288.37-.431.124-.144.165-.247.248-.412.082-.165.041-.309-.02-.432-.062-.123-.557-1.34-.762-1.836-.2-.48-.404-.415-.556-.423l-.474-.008c-.165 0-.432.062-.659.309-.226.247-.864.845-.864 2.061s.885 2.39 1.007 2.555c.124.165 1.745 2.664 4.228 3.734.59.255 1.05.407 1.41.521.592.19 1.131.163 1.557.1.475-.07 1.457-.596 1.663-1.17.206-.576.206-1.07.144-1.17-.06-.103-.224-.165-.473-.288Z" />
      </svg>
    </button>
    <BotaoLigar language={language} local="floating_button" className="botao-ligar--flutuante h-12 w-12 rounded-full" />
    </div>
    </>
  );
}

export default WhatsAppFloat;
