// Registro unico dos videos da galeria publica.
//
// Antes isso vivia dentro de app/(public)/galeria/page.tsx como um array solto
// com src/title/description/category. Faltava tudo que da identidade estavel a
// um video: id proprio, poster proprio e data de publicacao. O resultado era um
// JSON-LD em que os doze VideoObject apontavam para o mesmo thumbnailUrl (um
// /og-image.jpg que nem existe) e declaravam a mesma uploadDate inventada.
//
// Com o registro aqui, a pagina, o sitemap de videos e o botao de curtida leem
// a mesma fonte -- e o id semantico (`gallery:spitz-branco`) e o mesmo em todos
// os tres.
//
// As medidas reais (largura, altura, duracao) ficam em video-medidas.json,
// gerado por scripts/gen-video-posters.mjs a partir dos proprios arquivos. Nada
// ali e digitado a mao.

import medidas from "./video-medidas.json";

/** Data do primeiro lote de videos. Vem do historico do git
 *  (`git log --diff-filter=A` aponta 2026-05-25 para os arquivos que ja
 *  estavam em public/filhotes/videos), nao de estimativa. E a data de upload
 *  de fato: o dia em que o material passou a ser servido por
 *  byimperiodog.com.br.
 *
 *  Continua sendo o padrao de quem nao declara data propria. Video que entra
 *  depois declara a sua em `definir(...)` — herdar 2026-05-25 seria dizer ao
 *  Google que um arquivo de agosto esta no ar desde maio, que e exatamente o
 *  tipo de data inventada que fez este arquivo existir. */
export const VIDEO_UPLOAD_DATE = "2026-05-25";

export type GalleryVideoCategory = "canil" | "creme" | "laranja" | "branco" | "ninhada" | "raça";

export type GalleryVideo = {
  /** Id semantico e estavel, compartilhado com o sistema de curtidas. */
  readonly id: string;
  readonly slug: string;
  readonly src: string;
  readonly poster: string;
  readonly title: string;
  readonly description: string;
  readonly category: GalleryVideoCategory;
  /** Dia em que o arquivo passou a ser servido pelo site. */
  readonly uploadDate: string;
};

function definir(
  slug: string,
  title: string,
  description: string,
  category: GalleryVideoCategory,
  uploadDate: string = VIDEO_UPLOAD_DATE
): GalleryVideo {
  return {
    id: `gallery:${slug}`,
    slug,
    src: `/filhotes/videos/${slug}.mp4`,
    poster: `/filhotes/videos/posters/${slug}.webp`,
    title,
    description,
    category,
    uploadDate,
  };
}

// As descricoes descrevem o que aparece na tela. As versoes anteriores
// afirmavam coisa que nenhum video prova -- "cheia de personalidade e saude",
// "uma das cores mais cobicadas da raca", "veja como sao criados desde os
// primeiros dias". Saude nao se declara em legenda, raridade de cor nao tem
// fonte e a terceira dava a entender um acompanhamento de criacao que o video
// nao mostra.
export const GALLERY_VIDEOS: readonly GalleryVideo[] = [
  definir(
    "apresentacao-canil",
    "Por dentro da By Imperio Dog: apresentação do canil",
    "Conheça a By Imperio Dog e veja em vídeo o trabalho dedicado ao Spitz Alemão Anão (Lulu da Pomerânia) em Bragança Paulista, SP.",
    "canil"
  ),
  definir(
    "creme-dupla",
    "Dois Spitz Alemão Anão (Lulu da Pomerânia) creme: fofura em dobro",
    "Dois filhotes de Spitz Alemão Anão (Lulu da Pomerânia) creme juntos, mostrando de perto a pelagem clara e o jeito curioso da raça.",
    "creme"
  ),
  definir(
    "laranja-femea-jardim",
    "Spitz Alemão Anão (Lulu da Pomerânia) laranja fêmea explorando o jardim",
    "Uma fêmea laranja de Lulu da Pomerânia caminhando e explorando o jardim em um vídeo natural, sem filtros.",
    "laranja"
  ),
  // Entrou com o lote de 26/08/2026, junto das fotos de
  // lulu-pomerania-laranja-macho-01. Data real de entrada no repositorio,
  // conferida no git log do proprio .mp4 -- por isso nao usa VIDEO_UPLOAD_DATE.
  definir(
    "laranja-macho-gramado",
    "Lulu da Pomerânia laranja macho brincando no gramado",
    "Um Spitz Alemão Anão (Lulu da Pomerânia) laranja macho em movimento no gramado, filmado ao ar livre e em luz natural.",
    "laranja",
    "2026-08-26"
  ),
  definir(
    "laranja-macho-jardim",
    "Spitz laranja macho no jardim: energia e curiosidade",
    "Veja um macho laranja de Spitz Alemão Anão (Lulu da Pomerânia) brincando e explorando o espaço externo da By Imperio Dog.",
    "laranja"
  ),
  definir(
    "ninhada-creme-01",
    "Ninhada de Spitz creme: filhotes juntos em vídeo",
    "Uma ninhada de filhotes creme reunida, com movimentos e interação registrados em vídeo pela By Imperio Dog.",
    "ninhada"
  ),
  definir(
    "ninhada-jun22-01",
    "Ninhada de Lulu da Pomerânia, vídeo 1",
    "Primeiro vídeo de uma ninhada de Spitz Alemão Anão (Lulu da Pomerânia) da By Imperio Dog.",
    "ninhada"
  ),
  definir(
    "ninhada-jun22-02",
    "Ninhada de Lulu da Pomerânia, vídeo 2",
    "Segundo vídeo de uma ninhada de Spitz Alemão Anão (Lulu da Pomerânia) da By Imperio Dog.",
    "ninhada"
  ),
  definir(
    "ninhada-laranja-01",
    "Ninhada de Spitz laranja em movimento",
    "Filhotes laranja de Spitz Alemão Anão (Lulu da Pomerânia) juntos em um registro natural da ninhada.",
    "ninhada"
  ),
  definir(
    "spitz-anao",
    "Spitz Alemão Anão (Lulu da Pomerânia) em movimento: conheça a raça",
    "Veja de perto o porte, a pelagem e os movimentos do Spitz Alemão Anão, também conhecido como Lulu da Pomerânia.",
    "raça"
  ),
  definir(
    "spitz-branco",
    "Lulu da Pomerânia branco: pelagem e movimento",
    "Um Spitz Alemão Anão (Lulu da Pomerânia) branco em movimento, com destaque para a pelagem clara e volumosa.",
    "branco"
  ),
  definir(
    "spitz-creme",
    "Spitz creme em movimento: veja de perto",
    "Vídeo de um Spitz Alemão Anão (Lulu da Pomerânia) creme em movimento, mostrando a tonalidade e o volume da pelagem.",
    "creme"
  ),
  definir(
    "spitz-laranja-macho",
    "Lulu da Pomerânia laranja macho em movimento",
    "Veja de perto um macho laranja de Spitz Alemão Anão (Lulu da Pomerânia) em um vídeo real da By Imperio Dog.",
    "laranja"
  ),
  // Lote de setembro de 2026: arquivos que já estavam em public/filhotes/videos
  // sem watch page nem entrada no sitemap de vídeos. A data vem do nome do arquivo.
  definir(
    "branco-femea-jardim-20260926-01",
    "Lulu da Pomerânia branca fêmea no jardim (vídeo 1 de 5)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-26"
  ),
  definir(
    "branco-femea-jardim-20260926-02",
    "Lulu da Pomerânia branca fêmea no jardim (vídeo 2 de 5)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-26"
  ),
  definir(
    "branco-femea-jardim-20260926-03",
    "Lulu da Pomerânia branca fêmea no jardim (vídeo 3 de 5)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-26"
  ),
  definir(
    "branco-femea-jardim-20260926-04",
    "Lulu da Pomerânia branca fêmea no jardim (vídeo 4 de 5)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-26"
  ),
  definir(
    "branco-femea-jardim-20260926-05",
    "Lulu da Pomerânia branca fêmea no jardim (vídeo 5 de 5)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-26"
  ),
  definir(
    "branco-femea-coracoes-20260912-01",
    "Lulu da Pomerânia branca fêmea passeando na grama (vídeo 1 de 4)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada passeando na grama pela By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-12"
  ),
  definir(
    "branco-femea-coracoes-20260912-02",
    "Lulu da Pomerânia branca fêmea passeando na grama (vídeo 2 de 4)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada passeando na grama pela By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-12"
  ),
  definir(
    "branco-femea-coracoes-20260912-03",
    "Lulu da Pomerânia branca fêmea passeando na grama (vídeo 3 de 4)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada passeando na grama pela By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-12"
  ),
  definir(
    "branco-femea-coracoes-20260912-04",
    "Lulu da Pomerânia branca fêmea passeando na grama (vídeo 4 de 4)",
    "Uma fêmea branca de Spitz Alemão Anão (Lulu da Pomerânia) filmada passeando na grama pela By Imperio Dog, em luz natural.",
    "branco",
    "2026-09-12"
  ),
  definir(
    "preto-femea-jardim-20260926-01",
    "Lulu da Pomerânia preta fêmea no jardim (vídeo 1 de 4)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "raça",
    "2026-09-26"
  ),
  definir(
    "preto-femea-jardim-20260926-02",
    "Lulu da Pomerânia preta fêmea no jardim (vídeo 2 de 4)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "raça",
    "2026-09-26"
  ),
  definir(
    "preto-femea-jardim-20260926-03",
    "Lulu da Pomerânia preta fêmea no jardim (vídeo 3 de 4)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "raça",
    "2026-09-26"
  ),
  definir(
    "preto-femea-jardim-20260926-04",
    "Lulu da Pomerânia preta fêmea no jardim (vídeo 4 de 4)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada no jardim da By Imperio Dog, em luz natural.",
    "raça",
    "2026-09-26"
  ),
  definir(
    "preto-femea-flores-rosas-20260912-01",
    "Lulu da Pomerânia preta fêmea de perto (vídeo 1 de 3)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada de perto pela By Imperio Dog, mostrando a pelagem preta e volumosa.",
    "raça",
    "2026-09-12"
  ),
  definir(
    "preto-femea-flores-rosas-20260912-02",
    "Lulu da Pomerânia preta fêmea de perto (vídeo 2 de 3)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada de perto pela By Imperio Dog, mostrando a pelagem preta e volumosa.",
    "raça",
    "2026-09-12"
  ),
  definir(
    "preto-femea-flores-rosas-20260912-03",
    "Lulu da Pomerânia preta fêmea de perto (vídeo 3 de 3)",
    "Uma fêmea preta de Spitz Alemão Anão (Lulu da Pomerânia) filmada de perto pela By Imperio Dog, mostrando a pelagem preta e volumosa.",
    "raça",
    "2026-09-12"
  ),
  // O video da femea branca (spitz-femea-branco.mp4) estava aqui e saiu: o
  // arquivo desapareceu de public/filhotes/videos/ antes do commit e nao existe
  // em nenhum outro lugar do disco. Registro sem arquivo = <video:content_loc>
  // apontando para 404 no sitemap e player quebrado na pagina. Assim que o
  // arquivo voltar para public/filhotes/videos/spitz-femea-branco.mp4, basta
  // rodar `npm run gen:video-posters` e devolver a linha abaixo:
  //   definir("spitz-femea-branco", "Fêmea Branca no Gramado",
  //     "Spitz Alemão Anão branco fêmea andando pelo gramado, ao lado de outro
  //      filhote branco.", "branco", "<data real de entrada>"),
  // e reincluir "/filhotes/videos/spitz-femea-branco.mp4" nas imagens de
  // spitz-branco-femea-01 em content/puppies-static.ts.
] as const;

/** Data do video mais recente. O sitemap-index usa isto como lastmod do
 *  sitemap de videos — fixar VIDEO_UPLOAD_DATE ali deixava o arquivo dizendo
 *  "maio" no dia em que um video de agosto entrava nele. */
export const ULTIMO_VIDEO_UPLOAD_DATE: string = GALLERY_VIDEOS.reduce(
  (maior, video) => (video.uploadDate > maior ? video.uploadDate : maior),
  VIDEO_UPLOAD_DATE
);

export type VideoMedida = { width: number; height: number; duration: string };

/** Medidas lidas do arquivo. Devolve undefined enquanto o poster do video ainda
 *  nao tiver sido gerado -- quem consome decide se omite o campo no schema. */
export function medidaDoVideo(slug: string): VideoMedida | undefined {
  return (medidas as Record<string, VideoMedida>)[slug];
}

/** Busca sem fallback: rota desconhecida deve responder 404, nunca outro vídeo. */
export function videoDaGaleria(slug: string): GalleryVideo | undefined {
  return GALLERY_VIDEOS.find((video) => video.slug === slug);
}
