// Server component de proposito. Faixa de selos estatica.
import type { SiteLanguage } from "@/lib/site-language";

/**
 * TrustBar — Prova social compacta para inserir próximo a CTAs.
 *
 * Exibe: famílias atendidas | tempo de resposta | localização.
 * Usado na homepage hero, página de filhote e formulário de lead.
 *
 * Não congelamos nota/contagem no componente. O Perfil da Empresa real está
 * ligado no rodapé e na página de contato; a fonte viva continua sendo o Google.
 */

interface TrustBarProps {
  className?: string;
  variant?: "light" | "dark";
  language?: SiteLanguage;
}

export default function TrustBar({ className = "", variant = "light", language = "pt-BR" }: TrustBarProps) {

  const textColor = variant === "dark" ? "text-white/80" : "text-zinc-500";
  const dividerColor = variant === "dark" ? "text-white/30" : "text-zinc-300";

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs ${textColor} ${className}`}
      aria-label={{ "pt-BR": "Credenciais do canil", en: "About the breeder", es: "Sobre el criadero" }[language]}
    >
      {/* Área de atendimento */}
      <span className="flex items-center gap-1">
        <span aria-hidden="true">🐾</span>
        <span className="font-semibold">
          {{ "pt-BR": "Retirada ou entrega combinadas antes da reserva", en: "Pickup or delivery arranged before reservation", es: "Recogida o entrega acordadas antes de la reserva" }[language]}
        </span>
      </span>

      <span className={dividerColor} aria-hidden="true">·</span>

      {/* Resposta rápida */}
      <span className="flex items-center gap-1">
        <span aria-hidden="true">⚡</span>
        <span>{{ "pt-BR": "Atendimento todos os dias", en: "Assistance every day", es: "Atención todos los días" }[language]}</span>
      </span>

      <span className={dividerColor} aria-hidden="true">·</span>

      {/* Localização */}
      <span className="flex items-center gap-1">
        <span aria-hidden="true">📍</span>
        <span>Bragança Paulista, SP</span>
      </span>
    </div>
  );
}
