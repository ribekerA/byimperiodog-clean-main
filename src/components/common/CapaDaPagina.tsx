"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

// Capa grande no topo das páginas que não tinham imagem (pedido de 11/12/2026:
// "cada aba tem que ter uma capa bonita grandona, no celular e no computador").
//
// As imagens são ilustrações feitas com IA sobre o assunto de cada página. As
// fotos reais dos filhotes ficam só na vitrine (/filhotes e fichas), por isso
// nenhuma capa daqui usa foto de filhote à venda.
//
// A capa é decorativa e fica antes do conteúdo da página: o H1, o texto e os
// dados estruturados de cada página não mudam. Página sem entrada no mapa não
// ganha capa (home, vitrine, blog e fichas já têm a sua).

type Capa = { src: string; alt: string; foco?: string };

const C = (nome: string, alt: string, foco?: string): Capa => ({ src: `/images/capas/${nome}.webp`, alt, foco });

const CAPAS = {
  faq: C("faq-do-tutor", "Ilustração: tutora com caderno de anotações e um filhote de Lulu da Pomerânia laranja na sala"),
  guias: C("guias", "Ilustração: tutor lendo um guia ao lado de um Lulu da Pomerânia"),
  alimentacao: C("alimentacao", "Ilustração: Lulu da Pomerânia diante de um pote de ração numa cozinha clara"),
  cuidados: C("cuidados", "Ilustração: tutora escovando a pelagem de um Lulu da Pomerânia laranja"),
  escolher: C("como-escolher", "Ilustração: casal visitando um criador e conhecendo a mãe e os filhotes de Lulu da Pomerânia"),
  reserva: C("reserve", "Ilustração: família recebendo um filhote de Lulu da Pomerânia em casa"),
  ninhadas: C("ninhadas", "Ilustração: mãe Lulu da Pomerânia deitada com filhotes", "50% 55%"),
  galeria: C("galeria", "Ilustração: três filhotes de Lulu da Pomerânia, laranja, creme e preto, numa manta"),
  spitz: C("spitz-alemao", "Ilustração: Spitz Alemão Anão (Lulu da Pomerânia) adulto laranja num jardim"),
  lulu: C("lulu-da-pomerania", "Ilustração: Lulu da Pomerânia adulto creme sentado de frente numa sala clara"),
  pomeranian: C("pomeranian", "Ilustração: Lulu da Pomerânia passeando de peitoral num parque"),
  filhote: C("filhote", "Ilustração: filhote branco de Spitz Alemão Anão (Lulu da Pomerânia) seguro nas mãos de uma pessoa"),
  babyface: C("baby-face", "Ilustração: rosto redondo de filhote de Lulu da Pomerânia, focinho curto"),
  preto: C("preto", "Ilustração: filhote de Lulu da Pomerânia preto sentado numa manta marfim"),
  branco: C("branco", "Ilustração: filhote de Lulu da Pomerânia branco sentado numa manta marfim"),
  interior: C("interior", "Ilustração: Lulu da Pomerânia creme no gramado de uma casa de campo no interior de São Paulo"),
  entrega: C("entrega", "Ilustração: família recebendo um filhote de Lulu da Pomerânia na caixa de transporte"),
  sexo: C("macho-e-femea", "Ilustração: dois filhotes de Lulu da Pomerânia lado a lado, macho e fêmea"),
  processo: C("processo", "Ilustração: cinco filhotes de Lulu da Pomerânia de cores diferentes num gramado"),
  contato: C("contato", "Ilustração: tutora sorrindo ao celular com um Lulu da Pomerânia laranja no colo"),
  documentos: C("documentos", "Ilustração: pasta de documentos numa mesa, com um Lulu da Pomerânia ao lado"),
} satisfies Record<string, Capa>;

const POR_CAMINHO: Record<string, Capa> = {
  "/faq-do-tutor": CAPAS.faq,
  "/sobre": CAPAS.processo,
  "/contato": CAPAS.contato,
  "/guias": CAPAS.guias,
  "/guias/como-escolher-spitz-alemao-anao": CAPAS.escolher,
  "/guias/spitz-alemao-anao-alimentacao": CAPAS.alimentacao,
  "/guias/cuidados-basicos-spitz-alemao-anao": CAPAS.cuidados,
  "/reserve-seu-filhote": CAPAS.reserva,
  "/ninhadas": CAPAS.ninhadas,
  "/galeria": CAPAS.galeria,
  "/spitz-alemao": CAPAS.spitz,
  "/lulu-da-pomerania": CAPAS.lulu,
  "/pomeranian": CAPAS.pomeranian,
  "/spitz-alemao-preto": CAPAS.preto,
  "/spitz-alemao-branco": CAPAS.branco,
  "/spitz-alemao-baby-face": CAPAS.babyface,
  "/filhote-de-spitz-alemao": CAPAS.filhote,
  "/comprar-spitz-anao": CAPAS.reserva,
  "/criador-spitz-confiavel": CAPAS.escolher,
  "/lulu-da-pomerania-braganca-paulista": CAPAS.interior,
  "/canil-spitz-alemao-interior-sp": CAPAS.interior,
  "/filhotes/sao-paulo": CAPAS.entrega,
  "/filhotes/minas-gerais": CAPAS.entrega,
  "/filhotes/rio-de-janeiro": CAPAS.entrega,
  "/filhotes/sexo/femea": CAPAS.sexo,
  "/filhotes/sexo/macho": CAPAS.sexo,
  "/politica-de-privacidade": CAPAS.documentos,
  "/termos-de-uso": CAPAS.documentos,
  "/politica-editorial": CAPAS.documentos,
};

function capaDoCaminho(caminho: string | null): Capa | undefined {
  if (!caminho) return undefined;
  const limpo = caminho.length > 1 ? caminho.replace(/\/+$/, "") : caminho;
  if (POR_CAMINHO[limpo]) return POR_CAMINHO[limpo];
  if (limpo.startsWith("/filhotes/cidade/")) return CAPAS.entrega;
  return undefined;
}

export default function CapaDaPagina() {
  const capa = capaDoCaminho(usePathname());
  if (!capa) return null;
  return (
    <div className="capa-pagina">
      <Image
        src={capa.src}
        alt={capa.alt}
        fill
        priority
        sizes="100vw"
        className="capa-pagina-foto"
        style={capa.foco ? { objectPosition: capa.foco } : undefined}
      />
    </div>
  );
}
