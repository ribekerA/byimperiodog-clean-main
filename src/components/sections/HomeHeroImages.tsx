import Image from "next/image";

import { faseDoNatal } from "@/lib/temporada";
import christmasDesktop from "@/public/images/home/topo-natal-pc.webp";
import regularPhoto from "@/public/images/home/topo-quatro.webp";

type HomeHeroImagesProps = {
  regularAlt: string;
  christmasAlt: string;
  /** Mantido por compatibilidade com as páginas em inglês e espanhol. A nota
   *  do Google saiu do topo em 11/12/2026, a pedido: fica só no bloco de
   *  avaliações, mais abaixo na página. */
  idioma?: "pt" | "en" | "es";
};

export default function HomeHeroImages({
  regularAlt,
  christmasAlt,
}: HomeHeroImagesProps) {
  const christmas = faseDoNatal() !== null;
  const prioridade = christmas ? "high" : "low";
  const carga = christmas ? "eager" : "lazy";

  // Arte de Natal: a MESMA imagem no PC e no celular (pedido do canil em
  // 12/12/2026: mesmos cachorros, nas mesmas posições). No celular ela aparece
  // inteira, sem corte, e o texto fica numa faixa acima para não cobrir os
  // filhotes. O recorte em pé antigo (topo-natal-celular.webp) continua na
  // pasta public, só não é mais usado aqui.
  return (
    <div className="home-hero-images relative w-full">
      <div className="so-fora-do-natal">
        <Image
          src={regularPhoto}
          alt={regularAlt}
          className="h-auto w-full"
          sizes="100vw"
          loading={christmas ? "lazy" : "eager"}
          fetchPriority={christmas ? "low" : "high"}
        />
      </div>
      <div className="so-no-natal hero-natal">
        <Image
          src={christmasDesktop}
          alt={christmasAlt}
          className="hero-natal-foto"
          sizes="100vw"
          fetchPriority={prioridade}
          loading={carga}
        />
        <div className="hero-natal-texto">
          <p className="hero-natal-titulo" aria-hidden="true">Feliz Natal!</p>
          <p className="hero-natal-sub">O seu presente de Natal está aqui</p>
        </div>
      </div>
      <span className="neve-natal" aria-hidden="true" />
    </div>
  );
}
