// Último item das vitrines (11/12/2026).
//
// Com 13 filhotes numa grade de 3 colunas sobrava um buraco no fim. Este cartão
// entra sempre como último <li> e o CSS (`.fecho` em globals.css) faz ele
// ocupar exatamente as colunas que sobraram: 1, 2 ou a linha inteira. Funciona
// com qualquer quantidade de filhotes e em qualquer largura de tela.

import type { CSSProperties } from "react";

import { WHATSAPP_NUMBER, buildWhatsAppLink } from "@/lib/whatsapp";

type Props = {
  /** Onde o cartão está, vai na campanha do link; a referência interna é acrescentada só no clique (whatsapp-ref.ts). */
  origem: string;
  /** Recorte da página, se houver (cor ou sexo). */
  interesse?: string;
  /** Foto real de um filhote da própria página para o fundo do cartão.
   *  Pedido de 11/12/2026: na página de cor, o cartão ao lado do filhote
   *  mostrava outros cães; ali o fundo passa a ser foto do filhote da cor. */
  fotoFundo?: string;
};

const TELEFONE_VISIVEL = "(11) 96863-3239";

export default function CartaoDeFechamento({ origem, interesse, fotoFundo }: Props) {
  const mensagem = interesse
    ? `Olá! Não encontrei o ${interesse} que procuro na vitrine. Pode me avisar das próximas ninhadas?`
    : `Olá! Quero ser avisado(a) das próximas ninhadas de Spitz Alemão Anão.`;
  const wa = buildWhatsAppLink({
    message: mensagem,
    utmSource: "site",
    utmMedium: "cartao-fechamento",
    utmCampaign: origem,
  });

  return (
    <li className="fecho">
      <div
        className="fecho-cartao"
        style={fotoFundo ? ({ "--fecho-foto": `url("${fotoFundo}")` } as CSSProperties) : undefined}
      >
        <p className="fecho-selo">Lista de espera da criadora</p>
        <p className="fecho-titulo">Não encontrou o seu?</p>
        <p className="fecho-texto">
          Novas ninhadas chegam ao longo do ano. Diga a cor e o sexo que você sonha e a criadora te avisa antes de publicar.
        </p>
        <div className="fecho-botoes">
          <a href={wa} target="_blank" rel="noopener" className="fecho-wa">
            Entrar na lista pelo WhatsApp
          </a>
          <a href={`tel:+${WHATSAPP_NUMBER}`} className="fecho-tel" aria-label={`Ligar para ${TELEFONE_VISIVEL}`}>
            Ligar {TELEFONE_VISIVEL}
          </a>
        </div>
      </div>
    </li>
  );
}
