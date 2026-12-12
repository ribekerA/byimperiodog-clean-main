"use client";

/**
 * PuppyStickyFloatingCTA — CTA flutuante que aparece ao rolar.
 *
 * Desktop: card compacto no canto inferior-direito com thumbnail, nome e preço
 * Mobile:  barra inferior full-width
 *
 * Aparece após scrollY > 380px com spring entrance.
 */

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

import BotaoLigar from "@/components/common/BotaoLigar";
import { PixIcon } from "@/components/icons/PixIcon";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { PawConfettiButton } from "@/components/motion/PawConfetti";
import { partesDoPrecoNoPix, textoAPartirDeNoPix, textoReserva } from "@/domain/pricing";
import { useWhatsAppLink } from "@/hooks/useWhatsAppLink";
import { perguntarPeloFilhote } from "@/lib/nome-do-filhote";
import { optimizePuppyCardImage } from "@/lib/optimize-image";

// Formatacao de preco vem do dominio, nao daqui.
//
// Este arquivo tinha o seu proprio Intl.NumberFormat com style: "currency".
// Aquele formato separa "R$" do numero com espaco sem quebra (U+00A0), e o
// resto do site escreve "R$ 8.500" com espaco comum. Os dois sao identicos na
// tela e diferentes como texto: a pagina do filhote publicava o preco com
// U+00A0 enquanto a tabela publicava com espaco comum, e nenhuma checagem de
// texto conseguia ligar os dois. formatarPreco e a unica forma reconhecida.

// O CTA nao desaparece mais.
//
// Havia aqui um `status` que, valendo "sold" ou "vendido", devolvia null: a
// pagina daquele filhote perdia o CTA flutuante inteiro. Era o pior lugar
// possivel para desligar a conversao — sao paginas que continuam recebendo
// visita organica anos depois, e a visita chegava numa pagina sem porta de
// saida. A pagina e uma referencia visual permanente da combinacao de cor e
// sexo; o CTA existe justamente para levar essa visita ao atendimento, que e
// quem sabe o que existe hoje.

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Props {
  name: string;
  coverImage?: string;
  priceCents?: number;
  waLink: string;
  /** Rótulos da página ("Branco", "Fêmea") para o texto do botão. */
  corLabel?: string;
  sexLabel?: string;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function formatPrice(cents?: number) {
  if (!cents) return null;
  return textoAPartirDeNoPix(cents);
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function PuppyStickyFloatingCTA({ name, coverImage, priceCents, waLink, corLabel = "", sexLabel = "" }: Props) {
  const rotulo = perguntarPeloFilhote(corLabel, sexLabel);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const trackedWaLink = useWhatsAppLink(waLink);

  // Some enquanto o formulário "Avise-me da próxima ninhada" está na tela:
  // o cartão do PC cobria o campo de WhatsApp e a barra do celular cobria o
  // botão de enviar (conferência visual de 11/12/2026).
  const [formNaTela, setFormNaTela] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 380);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const alvos = document.querySelectorAll(".aviso-ninhada");
    if (!alvos.length || typeof IntersectionObserver === "undefined") return;
    const naTela = new Set<Element>();
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
      setFormNaTela(naTela.size > 0);
    });
    alvos.forEach((a) => obs.observe(a));
    return () => obs.disconnect();
  }, []);

  /**
   * A barra é `fixed bottom-0`: ela flutua sobre o fim da página, e no fim da
   * rolagem não sobra scroll para revelar o que ficou embaixo. No mobile isso
   * escondia por completo a última linha do rodapé — texto que o visitante
   * nunca conseguia ler nesta página.
   *
   * A reserva de espaço mora aqui, junto de quem cria a sobreposição, e não no
   * rodapé: o rodapé é global e não tem como saber que ESTA página tem barra.
   * Entra na montagem, não em `visible`, porque crescer a página no instante
   * em que a barra aparece seria mudar o chão debaixo de quem está rolando.
   */
  useEffect(() => {
    document.body.classList.add("tem-cta-fixo");
    return () => document.body.classList.remove("tem-cta-fixo");
  }, []);

  const price = formatPrice(priceCents);

  return (
    <AnimatePresence>
      {visible && !formNaTela && (
        <>
          {/* Fundo em bg-white/95: até 18/11/2026 era bg-white/96, passo que o
              Tailwind 3 não tem. A classe não gerava CSS, o cartão ficava
              transparente e o preço sumia sobre o rodapé verde. */}
          {/* ── Mobile: barra inferior ─────────────────────────────────────── */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-100 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden"
            style={{ bottom: 'var(--consent-banner-height, 0px)' }}
            initial={{ y: reduced ? 0 : 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduced ? 0 : 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
          >
            <div className="flex items-stretch gap-2">
            <PawConfettiButton
              href={trackedWaLink}
              data-wa-placement="floating_button"
              rel="noreferrer"
              target="_blank"
              wrapperClassName="min-w-0 flex-1"
              className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-6 text-base font-semibold text-white shadow-lg hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              emojis="paw"
              count={12}
              aria-label={`${rotulo} no WhatsApp — referência: ${name}`}
            >
              <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
              {rotulo}
            </PawConfettiButton>
            <BotaoLigar formato="rotulo" local="floating_button" className="h-[52px] w-[52px] shrink-0 rounded-xl" />
            </div>
          </motion.div>

          {/* ── Desktop: card flutuante ────────────────────────────────────── */}
          <motion.div
            className="fixed bottom-6 right-6 z-40 hidden w-72 overflow-hidden rounded-2xl border border-zinc-200 bg-white/95 shadow-2xl backdrop-blur-md lg:block"
            initial={{ y: reduced ? 0 : 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: reduced ? 0 : 40, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
          >
            {/* Thumbnail */}
            {coverImage && (
              <div className="relative aspect-video w-full overflow-hidden bg-zinc-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  // O card tem 288px de largura (w-72); a original nao cabia
                  // em nada disso e ainda era baixada inteira.
                  src={optimizePuppyCardImage(coverImage) || coverImage}
                  alt={name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.35) 100%)" }}
                  aria-hidden="true"
                />
                <p className="absolute bottom-2 left-3 text-sm font-bold text-white drop-shadow">
                  {name}
                </p>
              </div>
            )}

            <div className="p-4">
              {/* Preço */}
              {price && (
                <div className="mb-3">
                  <p className="preco-premium text-xl">
                    <span className="block text-xs font-semibold">{partesDoPrecoNoPix(priceCents ?? 0).prefixo}</span>{" "}
                    <span className="whitespace-nowrap">{partesDoPrecoNoPix(priceCents ?? 0).valor}</span>{" "}
                    <span className="inline-flex items-center gap-1 whitespace-nowrap align-middle text-xs font-semibold"><PixIcon size={14} />{partesDoPrecoNoPix(priceCents ?? 0).sufixo}</span>
                  </p>
                  {/* O valor viaja junto do botão: quem rola até o fim da
                      ficha decide com o preço à vista, não com a memória dele. */}
                  {priceCents != null && priceCents > 0 && (
                    <p className="mt-0.5 text-xs leading-snug text-[var(--text-muted)]">{textoReserva(priceCents)}</p>
                  )}
                </div>
              )}

              {/* CTA */}
              <PawConfettiButton
                href={trackedWaLink}
                data-wa-placement="floating_button"
                rel="noreferrer"
                target="_blank"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-bold text-[var(--brand-foreground)] shadow transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                emojis="mixed"
                count={14}
                aria-label={`${rotulo} no WhatsApp — referência: ${name}`}
              >
                <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
                {rotulo}
              </PawConfettiButton>
              <BotaoLigar formato="numero" local="floating_button" className="mt-2 min-h-[42px] w-full rounded-xl text-sm" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
