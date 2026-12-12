// Cartão de Natal com Papai Noel ou rena, usado nas páginas internas.
// Fica escondido pelo CSS (.so-no-natal) fora de 1º a 31/12, e a imagem é
// "lazy": fora do Natal o navegador nem chega a baixá-la.
// As frases não prometem data de entrega: isso o canil ainda não confirmou.

const PERSONAGENS = {
  "papai-noel": { src: "/images/natal/papai-noel.webp", width: 287, height: 520 },
  rena: { src: "/images/natal/rena.webp", width: 310, height: 520 },
} as const;

type NatalCartaoProps = {
  personagem: keyof typeof PERSONAGENS;
  titulo: string;
  frase: string;
  saudacao?: string;
  cta?: { href: string; label: string; externo?: boolean };
  className?: string;
};

export default function NatalCartao({ personagem, titulo, frase, saudacao = "Feliz Natal!", cta, className = "" }: NatalCartaoProps) {
  const img = PERSONAGENS[personagem];
  return (
    <aside className={`so-no-natal natal-cartao-caixa ${className}`} aria-label={saudacao}>
      <div className={`natal-cartao natal-cartao--${personagem}`}>
        <span className="natal-cartao-luzes" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- decoração sazonal, sem otimização */}
        <img
          className="natal-cartao-personagem"
          src={img.src}
          width={img.width}
          height={img.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div className="natal-cartao-texto">
          <p className="natal-cartao-saudacao">{saudacao}</p>
          <p className="natal-cartao-titulo">{titulo}</p>
          <p className="natal-cartao-frase">{frase}</p>
          {cta && (
            <a
              className="natal-cartao-cta"
              href={cta.href}
              {...(cta.externo ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {cta.label}
              <span aria-hidden="true">›</span>
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
