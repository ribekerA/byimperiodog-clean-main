import Image from "next/image";

import { faseDoNatal } from "@/lib/temporada";
import christmasPhoto from "@/public/images/home/topo-quatro-natal.webp";
import regularPhoto from "@/public/images/home/topo-quatro.webp";

type HomeHeroImagesProps = {
  regularAlt: string;
  christmasAlt: string;
};

export default function HomeHeroImages({ regularAlt, christmasAlt }: HomeHeroImagesProps) {
  const christmas = faseDoNatal() !== null;

  return (
    <div className="home-hero-images relative mx-auto max-w-[1180px]">
      <div className="so-fora-do-natal">
        <Image
          src={regularPhoto}
          alt={regularAlt}
          className="h-auto w-full"
          sizes="(min-width: 1180px) 1180px, 100vw"
          loading={christmas ? "lazy" : "eager"}
          fetchPriority={christmas ? "low" : "high"}
        />
      </div>
      <div className="so-no-natal">
        <Image
          src={christmasPhoto}
          alt={christmasAlt}
          className="h-auto w-full"
          sizes="(min-width: 1180px) 1180px, 100vw"
          loading={christmas ? "eager" : "lazy"}
          fetchPriority={christmas ? "high" : "low"}
        />
      </div>
      <span className="neve-natal" aria-hidden="true" />
    </div>
  );
}
