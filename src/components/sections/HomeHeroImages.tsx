import Image, { getImageProps } from "next/image";

import { faseDoNatal } from "@/lib/temporada";
import christmasPhone from "@/public/images/home/topo-natal-celular.webp";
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

  // Arte de Natal com direção de arte: no PC a cena larga ocupa a tela toda,
  // no celular entra um recorte em pé centrado nos filhotes. Os textos e o
  // botão são HTML por cima da foto, então ficam nítidos em qualquer tela.
  const { props: pc } = getImageProps({ src: christmasDesktop, alt: christmasAlt, sizes: "100vw", fetchPriority: prioridade, loading: carga });
  const {
    props: { srcSet: celularSrcSet },
  } = getImageProps({ src: christmasPhone, alt: christmasAlt, sizes: "100vw" });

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
        <picture>
          <source media="(max-width: 767px)" srcSet={celularSrcSet} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- o alt vem de getImageProps */}
          <img {...pc} className="hero-natal-foto" />
        </picture>
        <div className="hero-natal-texto">
          <p className="hero-natal-titulo" aria-hidden="true">Feliz Natal!</p>
          <p className="hero-natal-sub">O seu presente de Natal está aqui</p>
        </div>
      </div>
      <span className="neve-natal" aria-hidden="true" />
    </div>
  );
}
