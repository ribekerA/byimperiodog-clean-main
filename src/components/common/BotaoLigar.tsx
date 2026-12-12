import { Phone } from "lucide-react";

import { BRAND } from "@/domain/config";
import type { SiteLanguage } from "@/lib/site-language";

// Botão de ligação ao lado do WhatsApp, pedido em 08/12/2026: há quem não use
// WhatsApp e prefira telefonar. Mesmo número do atendimento.
export const TELEFONE_LINK = `tel:${BRAND.contact.phone.replace(/[^\d+]/g, "")}`;

const TEXTO = {
  "pt-BR": { curto: "Ligar", longo: "Ligar para" },
  en: { curto: "Call", longo: "Call" },
  es: { curto: "Llamar", longo: "Llamar al" },
} as const;

type Props = {
  /** "icone": só o telefone; "rotulo": ícone com "Ligar" embaixo; "numero": ícone, "Ligar" e o número. */
  formato?: "icone" | "rotulo" | "numero" | "so-numero";
  language?: SiteLanguage;
  className?: string;
  local: string;
};

export default function BotaoLigar({ formato = "icone", language = "pt-BR", className = "", local }: Props) {
  const t = TEXTO[language];
  const rotuloAcessivel = `${t.longo} ${BRAND.contact.phoneDisplay}`;
  return (
    <a
      href={TELEFONE_LINK}
      aria-label={rotuloAcessivel}
      title={rotuloAcessivel}
      data-phone-placement={local}
      className={`botao-ligar botao-ligar--${formato} ${className}`}
    >
      <Phone className="botao-ligar-icone" aria-hidden="true" />
      {formato === "rotulo" && <span className="botao-ligar-texto">{t.curto}</span>}
      {formato === "so-numero" && <span className="botao-ligar-texto">{BRAND.contact.phoneDisplay}</span>}
      {formato === "numero" && (
        <span className="botao-ligar-texto">
          {t.curto} {BRAND.contact.phoneDisplay}
        </span>
      )}
    </a>
  );
}
