// Legendas do álbum de clientes — escrito à mão, ao contrário de
// clientPhotos.ts, que é regerado a cada build a partir de public/clientes.
//
// Só entra aqui a família cuja identificação veio da criadora. Foto sem
// entrada neste mapa aparece sem legenda, e é assim de propósito: a versão
// anterior do carrossel sorteava a cidade por posição (`CITY_POOL[i % n]`),
// ou seja, atribuía origem à família pela ordem do slide. Isso não volta.
//
// A chave é o nome do arquivo dentro de public/clientes, em minúsculas.

export type ClientPhotoCaption = {
  /** Como a família é identificada na legenda. */
  name: string;
  /** Cidade informada pela própria família. */
  city: string;
};

const CLIENT_PHOTO_CAPTIONS: Record<string, ClientPhotoCaption> = {
  "jeeh-souza-theo.webp": { name: "Jeeh Souza e Theo", city: "Atibaia, SP" },
  "emily-pompom.jpg": { name: "Emily e PomPom", city: "São José dos Campos, SP" },
  "ronaldo-braganca-paulista.jpeg": { name: "Ronaldo", city: "Bragança Paulista, SP" },
  "bruno-familia-jundiai.jpeg": { name: "Bruno e família", city: "Jundiaí, SP" },
  "ana-paula-jundiai.jpeg": { name: "Ana Paula", city: "Jundiaí, SP" },
};

/**
 * Ordem de exibição do álbum (11/12/2026, a pedido). clientPhotos.ts sai em
 * ordem alfabética e deixava "Ana Paula" e "Bruno e família", ambos de Jundiaí,
 * lado a lado. Aqui as fotos mais nítidas e alegres abrem o álbum e as duas de
 * Jundiaí ficam separadas. Foto que não estiver nesta lista entra no fim, na
 * ordem do arquivo gerado, então nenhuma foto some.
 */
export const CLIENT_PHOTO_ORDER: readonly string[] = [
  "emily-pompom.jpg",
  "cliente25-byimperiodog.jpeg",
  "jeeh-souza-theo.webp",
  "cliente27-byimperiodog.jpeg",
  "cliente20-byimperiodog.jpeg",
  "ronaldo-braganca-paulista.jpeg",
  "cliente24-byimperiodog.jpeg",
  "bruno-familia-jundiai.jpeg",
  "cliente31-byimperiodog.jpeg",
  "fernanda.jpeg",
  "camila.jpeg",
  "ricardo.jpeg",
  "cliente16-byimperiodog.jpeg",
  "cliente8-byimperiodog.jpeg",
  "patricia.jpeg",
  "cliente18-byimperiodog.jpeg",
  "cliente3-byimperiodog.jpeg",
  "cliente17-byimperiodog.jpeg",
  "lucas.jpeg",
  "cliente30-byimperiodog.jpeg",
  "ana-paula-jundiai.jpeg",
];

/** Lista do álbum na ordem de exibição, sem perder nenhuma foto. */
export function ordenarFotos<T extends { src: string }>(fotos: readonly T[]): T[] {
  const pos = new Map(CLIENT_PHOTO_ORDER.map((n, i) => [n, i]));
  const chave = (s: string) => (s.split("/").pop() ?? "").toLowerCase();
  return fotos
    .map((f, i) => ({ f, i, p: pos.get(chave(f.src)) }))
    .sort((a, b) => (a.p ?? 1000 + a.i) - (b.p ?? 1000 + b.i))
    .map((x) => x.f);
}

/** Legenda de uma foto do álbum, ou null quando a origem não é conhecida. */
export function captionFor(src: string): ClientPhotoCaption | null {
  const base = (src.split("/").pop() ?? "").toLowerCase();
  return CLIENT_PHOTO_CAPTIONS[base] ?? null;
}

export default CLIENT_PHOTO_CAPTIONS;
