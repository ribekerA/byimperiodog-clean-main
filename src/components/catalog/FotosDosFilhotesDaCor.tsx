// Fotos reais dos filhotes da cor, já abertas (12/12/2026, pedido da dona).
//
// Na página de cor, o espaço ao lado do filhote tinha o cartão "Não encontrou
// o seu?" com uma foto grande de fundo. Ali agora entram todas as fotos reais
// de cada filhote daquela cor, sem precisar clicar para abrir. O aviso de
// ninhada continua logo abaixo da grade (AvisoDeNinhada).

import Image from "next/image";
import Link from "next/link";

type Filhote = { slug: string; name: string; images?: string[] };

export default function FotosDosFilhotesDaCor({ filhotes, cor }: { filhotes: Filhote[]; cor: string }) {
  const grupos = filhotes
    .map((f) => ({ ...f, fotos: (f.images ?? []).filter((img) => !img.endsWith(".mp4")) }))
    .filter((f) => f.fotos.length > 0);
  if (grupos.length === 0) return null;

  return (
    <li className="fecho fotos-cor">
      <div className="fotos-cor-cartao">
        <p className="fecho-selo">Fotos reais</p>
        {grupos.map((f) => {
          return (
            <div key={f.slug} className="fotos-cor-grupo">
              <p className="fotos-cor-nome">
                {f.name}
              </p>
              <ul className="fotos-cor-grade">
                {f.fotos.map((foto, i) => (
                  <li key={foto}>
                    <Link href={`/filhotes/${f.slug}`} className="fotos-cor-foto" aria-label={`Ver ${f.name}, foto ${i + 1}`}>
                      <Image
                        src={foto}
                        fill
                        sizes="(min-width: 1180px) 190px, (min-width: 640px) 16vw, 46vw"
                        quality={75}
                        alt={`Foto real ${i + 1} do filhote ${f.name} (${cor})`}
                        className="object-cover"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </li>
  );
}
