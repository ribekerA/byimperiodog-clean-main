"use client";

/**
 * "Ver parcelas" da ficha do filhote.
 *
 * Mostra o valor no PIX e, para cada quantidade de parcelas com taxa
 * cadastrada em domain/pricing.TAXAS_CARTAO, o valor das parcelas.
 * A taxa da maquininha já está dentro do valor e não aparece, e o total do
 * cartão também não: decisões do usuário em 25/11/2026. Desde 02/12/2026 a
 * janela é uma tabela no visual da arte de parcelamento do canil (verde,
 * dourado e PIX em destaque), com laço e azevinho no tema de Natal.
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
    christmas: "Edição de Natal",
    colInstallments: "Parcelas",
    colValue: "Valor de cada parcela",
    brands: "Cartões Visa e Mastercard. Para Elo e Amex, consulte no atendimento.",
    cents: "A 1ª parcela pode ter alguns centavos a mais.",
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
    christmas: "Christmas edition",
    colInstallments: "Installments",
    colValue: "Each installment",
    brands: "Visa and Mastercard. For Elo and Amex, ask the breeder.",
    cents: "The first installment may be a few cents higher.",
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
    christmas: "Edición de Navidad",
    colInstallments: "Cuotas",
    colValue: "Valor de cada cuota",
    brands: "Tarjetas Visa y Mastercard. Para Elo y Amex, consulta con la criadora.",
    cents: "La 1.ª cuota puede tener algunos centavos más.",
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
  const formatar = (cents: number) => (language === "en" ? formatarPrecoEmIngles(cents, true) : formatarPrecoComCentavos(cents));
  const pix = formatar(priceCents);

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
        <Dialog.Overlay className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="parcelas-modal fixed left-1/2 top-1/2 z-[121] max-h-[90vh] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto focus:outline-none">
          <span className="parcelas-laco" aria-hidden="true" />
          <span className="parcelas-azevinho" aria-hidden="true" />
          <p className="parcelas-marca" aria-hidden="true">By Imperio Dog</p>
          <p className="parcelas-lema" aria-hidden="true">Sementinhas de Amor</p>
          <Dialog.Title className="parcelas-titulo">{copy.title}</Dialog.Title>
          <p className="parcelas-natal" aria-hidden="true">{copy.christmas}</p>
          <Dialog.Description className="parcelas-pix">
            <span>{copy.pix}</span> <strong>{pix}</strong>
          </Dialog.Description>

          <table className="parcelas-tabela">
            <caption className="sr-only">{copy.credit}</caption>
            <thead>
              <tr>
                <th scope="col">{copy.colInstallments}</th>
                <th scope="col">{copy.colValue}</th>
              </tr>
            </thead>
            <tbody>
              {opcoes.map((opcao) => (
                <tr key={opcao.parcelas}>
                  <th scope="row">{opcao.parcelas}x</th>
                  <td>
                    <span className="sr-only">{copy.format(opcao)}</span>
                    <span aria-hidden="true">{formatar(opcao.parcelas === 1 ? opcao.totalCents : opcao.demaisCents)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="parcelas-bandeiras">{copy.brands}</p>
          <p className="parcelas-aviso">{copy.cents} {copy.disclaimer}</p>

          <Dialog.Close className="parcelas-fechar" aria-label={copy.close}>
            <X className="h-5 w-5" aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
