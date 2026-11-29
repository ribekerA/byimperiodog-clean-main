"use client";

/**
 * "Ver parcelas" da ficha do filhote.
 *
 * Mostra o valor no PIX e, para cada quantidade de parcelas com taxa
 * cadastrada em domain/pricing.TAXAS_CARTAO, o valor das parcelas.
 * A taxa da maquininha já está dentro do valor e não aparece, e o total do
 * cartão também não: decisões do usuário em 25/11/2026.
 *
 * Sem nenhuma taxa cadastrada, o componente não renderiza nada.
 */

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import {
  formatarPrecoComCentavos,
  formatarPrecoEmIngles,
  opcoesNoCartao,
  textoDasParcelas,
  textoDasParcelasEmIngles,
  textoDasParcelasEmEspanhol,
  textoNoCartao,
} from "@/domain/pricing";
import type { SiteLanguage } from "@/lib/site-language";

type Props = {
  priceCents: number;
  /**
   * Classe da linha "ou em até 12x no cartão. Ver parcelas". Sem ela, vale o
   * estilo da ficha do filhote; os cartões da vitrine passam a sua
   * (.cartao-filhote-parcelas, .vc-parcelas em globals.css).
   */
  className?: string;
  /** Nome do filhote para o leitor de tela, quando há vários botões na página. */
  rotulo?: string;
  language?: SiteLanguage;
};

const LINHA_DA_FICHA = "mt-0.5 text-sm text-zinc-600";
const BOTAO_DA_FICHA =
  "font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500";

const COPY = {
  "pt-BR": {
    action: "Ver parcelas",
    title: "Simulação de parcelas",
    pix: "No PIX:",
    credit: "Cartão de crédito",
    disclaimer: "Simulação para o valor desta página. Disponibilidade e condições são confirmadas no atendimento e no contrato.",
    close: "Fechar simulação",
    format: textoDasParcelas,
    preposition: "de",
  },
  en: {
    action: "View installments",
    title: "Installment estimate",
    pix: "By Pix:",
    credit: "Credit card",
    disclaimer: "Estimate based on the listed price. Availability and payment terms are confirmed with the breeder and in the contract.",
    close: "Close estimate",
    format: textoDasParcelasEmIngles,
    preposition: "for",
  },
  es: {
    action: "Ver cuotas",
    title: "Simulación de cuotas",
    pix: "Con Pix:",
    credit: "Tarjeta de crédito",
    disclaimer: "Simulación basada en el precio indicado. La disponibilidad y las condiciones se confirman con la criadora y en el contrato.",
    close: "Cerrar simulación",
    format: textoDasParcelasEmEspanhol,
    preposition: "de",
  },
};

export function SimuladorDeParcelas({ priceCents, className, rotulo, language = "pt-BR" }: Props) {
  const opcoes = opcoesNoCartao(priceCents);
  const maior = opcoes.at(-1);
  if (!maior) return null;

  const copy = COPY[language];
  const resumo = {
    "pt-BR": `ou ${textoNoCartao(priceCents)}`,
    en: `or up to ${maior.parcelas} credit card installments`,
    es: `o hasta ${maior.parcelas} cuotas con tarjeta de crédito`,
  }[language];
  const pix = language === "en" ? formatarPrecoEmIngles(priceCents, true) : formatarPrecoComCentavos(priceCents);

  return (
    <Dialog.Root>
      <p className={className ?? LINHA_DA_FICHA}>
        {resumo}.{" "}
        <Dialog.Trigger asChild>
          <button
            type="button"
            className={className ? undefined : BOTAO_DA_FICHA}
            aria-label={rotulo ? `${copy.action} ${copy.preposition} ${rotulo}` : undefined}
          >
            {copy.action}
          </button>
        </Dialog.Trigger>
      </p>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[121] max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl focus:outline-none sm:p-6">
          <Dialog.Title className="pr-8 text-lg font-semibold text-zinc-900">{copy.title}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-zinc-600">
            {copy.pix}{" "}<strong className="text-zinc-900">{pix}</strong>
          </Dialog.Description>

          <h3 className="mt-4 border-b border-zinc-200 pb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {copy.credit}
          </h3>
          <ul className="text-sm">
            {opcoes.map((opcao) => (
              <li key={opcao.parcelas} className="border-b border-zinc-100 py-2.5 font-medium text-zinc-900 last:border-0">
                {copy.format(opcao)}
              </li>
            ))}
          </ul>

          <p className="mt-4 text-xs leading-relaxed text-zinc-500">
            {copy.disclaimer}
          </p>

          <Dialog.Close
            className="absolute right-3 top-3 rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label={copy.close}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
