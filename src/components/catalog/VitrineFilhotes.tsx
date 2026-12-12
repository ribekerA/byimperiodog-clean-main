"use client";

import { ChevronRight, FileText, Headset, Heart, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { ComponentType, ReactNode, SVGProps } from "react";

import CartaoDeFechamento from "@/components/catalog/CartaoDeFechamento";
import BotaoLigar from "@/components/common/BotaoLigar";
import NatalCartao from "@/components/common/NatalCartao";
import { PataIcon } from "@/components/icons/PataIcon";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import AvaliacoesRotativas from "@/components/reviews/AvaliacoesRotativas";
import { useWhatsAppLink } from "@/hooks/useWhatsAppLink";
import { buildWhatsAppLink } from "@/lib/whatsapp";

import AvisoDeNinhada from "./AvisoDeNinhada";
import CartaoDaVitrine from "./CartaoDaVitrine";
import VitrineTopo from "./VitrineTopo";

// A página /filhotes, no desenho aprovado em 06/11/2026. As páginas regionais
// continuam em StaticCatalog, com a busca e o cartão de sempre.

type Filhote = {
  id: string;
  slug: string;
  name: string;
  cardTitle?: string;
  color?: string;
  cor?: string;
  sex?: string;
  gender?: string;
  priceCents?: number;
  price_cents?: number;
  images: string[];
  [key: string]: unknown;
};

type Icone = ComponentType<SVGProps<SVGSVGElement>>;

const PILARES: { icone: Icone; texto: string }[] = [
  { icone: ShieldCheck, texto: "Orientação na escolha" },
  { icone: PataIcon, texto: "Acompanha­mento pós-reserva" },
  { icone: FileText, texto: "Documentação orientada" },
  { icone: Headset, texto: "Atendimento humanizado" },
];

// A ordem é a do desenho. Cor sem filhote publicado continua no filtro: a pessoa
// escolhe, vê que não há foto agora e é levada ao WhatsApp para perguntar.
const CORES_DO_FILTRO = ["branco", "preto", "chocolate", "laranja", "creme", "merle", "particolor"];
// Foto real de um filhote de cada cor (as mesmas da seção de cores da home).
const MINIATURA_DA_COR: Record<string, string> = {
  branco: "/filhotes/branco/branco-femea-jardim-01.jpg",
  preto: "/filhotes/preto/preto-filhote-flores-01.jpg",
  chocolate: "/filhotes/chocolate/chocotan-macho-20261120-01.jpg",
  laranja: "/filhotes/laranja/laranja-femea-01.jpg",
  creme: "/filhotes/creme/creme-femea-01.jpg",
  merle: "/filhotes/merle/merle-femea-20261120-01.jpg",
  particolor: "/filhotes/particolor/particolor-chocolate-macho-20261120-01.jpg",
};
const SEXOS_DO_FILTRO = [
  { valor: "female", rotulo: "Fêmea" },
  { valor: "male", rotulo: "Macho" },
];

const corDoFilhote = (p: Filhote) => p.color ?? p.cor?.toLowerCase() ?? "";
const sexoDoFilhote = (p: Filhote) => p.sex ?? p.gender ?? "";

// `faixaDePreco` chega pronta do servidor (FaixaDePrecoDaVitrine): assim a tabela
// de preços não entra no pacote do navegador.
export default function VitrineFilhotes({ puppies, faixaDePreco }: { puppies: Filhote[]; faixaDePreco?: ReactNode }) {
  const [filtroCor, setFiltroCor] = useState("");
  const [filtroSexo, setFiltroSexo] = useState("");

  const cores = useMemo(() => {
    const publicadas = puppies.map(corDoFilhote).filter(Boolean);
    return Array.from(new Set([...CORES_DO_FILTRO, ...publicadas]));
  }, [puppies]);

  // Sem reordenar: `puppiesPublicados` já chega na ordem comercial, e filtrar
  // preserva a ordem de entrada.
  const filtrados = useMemo(
    () =>
      puppies.filter(
        (p) => (!filtroCor || corDoFilhote(p) === filtroCor) && (!filtroSexo || sexoDoFilhote(p) === filtroSexo),
      ),
    [puppies, filtroCor, filtroSexo],
  );

  const temFiltro = Boolean(filtroCor || filtroSexo);
  const limpar = () => {
    setFiltroCor("");
    setFiltroSexo("");
  };

  const linkSemFoto = useMemo(() => {
    const pedido = [filtroCor, SEXOS_DO_FILTRO.find((s) => s.valor === filtroSexo)?.rotulo.toLowerCase()]
      .filter(Boolean)
      .join(" ");
    return buildWhatsAppLink({
      message: `Olá! Vi a vitrine do site e gostaria de saber se há alguma opção de Spitz Alemão Anão (Lulu da Pomerânia) ${pedido} no momento.`,
      utmSource: "site",
      utmMedium: "catalog_empty",
      utmCampaign: "filhotes",
      utmContent: pedido.replace(/\s/g, "_") || undefined,
    });
  }, [filtroCor, filtroSexo]);
  const waSemFoto = useWhatsAppLink(linkSemFoto);

  return (
    <>
      <VitrineTopo />
      {faixaDePreco}
      <NatalCartao
        personagem="papai-noel"
        className="natal-cartao-vitrine"
        titulo="O seu presente de Natal está aqui"
        frase="Escolha o Lulu da Pomerânia que vai encher a sua casa de amor, alegria e patinhas felizes nestas festas."
      />

      <section id="vitrine" className="vf tema-claro">
        {/* Desde 18/11/2026 os filtros e os cartões vêm logo depois da faixa de
            preço. O bloco "Um amor para chamar de seu" e os quatro pilares
            ficavam aqui e empurravam o primeiro cartão para fora da primeira
            tela do celular: quem chega pelo anúncio procurando o filhote via
            texto antes da foto. Ele continua na página, depois da grade. */}

        {/* data-wa-safe-zone: a bolha do WhatsApp voltou à vitrine em 17/11/2026
            e cobria o último chip visível; sobre a fileira ela sai da frente. */}
        {/* Filtros de 11/12/2026: cada cor com a foto de um filhote real dela,
            toque de 48 px e a opção escolhida em verde com anel dourado. */}
        <div data-wa-safe-zone className="vf-filtros vf-filtros2" role="group" aria-label="Filtrar filhotes por cor e sexo">
          <p className="vf-filtros-rotulo" aria-hidden="true">Escolha a cor</p>
          <div className="vf-filtros-cores">
            <button type="button" className="vf-filtro vf-filtro2" aria-pressed={!filtroCor} onClick={() => setFiltroCor("")}>
              <span className="vf-filtro-miniatura vf-filtro-miniatura--todos" aria-hidden="true">
                <PataIcon />
              </span>
              <span>Todas</span>
            </button>
            {cores.map((cor) => {
              const miniatura = MINIATURA_DA_COR[cor];
              return (
                <button
                  key={cor}
                  type="button"
                  className="vf-filtro vf-filtro2"
                  aria-pressed={filtroCor === cor}
                  onClick={() => setFiltroCor(cor === filtroCor ? "" : cor)}
                >
                  <span className="vf-filtro-miniatura" aria-hidden="true">
                    {miniatura ? (
                      <Image src={miniatura} alt="" width={40} height={40} sizes="40px" quality={45} className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <span>{cor.charAt(0).toUpperCase() + cor.slice(1)}</span>
                </button>
              );
            })}
          </div>
          <div className="vf-filtros-sexo">
            {SEXOS_DO_FILTRO.map(({ valor, rotulo }) => (
              <button
                key={valor}
                type="button"
                className="vf-filtro vf-filtro2 vf-filtro-sexo"
                aria-pressed={filtroSexo === valor}
                onClick={() => setFiltroSexo(valor === filtroSexo ? "" : valor)}
              >
                <span aria-hidden="true" className="vf-filtro-simbolo">{valor === "female" ? "♀" : "♂"}</span>
                <span>{rotulo}</span>
              </button>
            ))}
            {temFiltro && (
              <button type="button" className="vf-filtro vf-filtro2 vf-filtro-limpar" onClick={limpar}>
                ✕ Limpar filtros
              </button>
            )}
          </div>
        </div>

        <div className="vf-miolo">
          <h2 className="sr-only">Vitrine de filhotes</h2>
          <p className="sr-only" role="status">
            {filtrados.length} {filtrados.length === 1 ? "referência" : "referências"} na vitrine.
          </p>

          {filtrados.length > 0 ? (
            <ul className="vf-grade">
              {filtrados.map((p) => (
                <li key={p.id}>
                  <CartaoDaVitrine
                    slug={p.slug}
                    name={p.name}
                    cardTitle={p.cardTitle}
                    color={p.color}
                    cor={p.cor}
                    sex={p.sex}
                    gender={p.gender}
                    priceCents={p.priceCents}
                    price_cents={p.price_cents}
                    images={p.images}
                  />
                </li>
              ))}
              <CartaoDeFechamento origem="vitrine" />
            </ul>
          ) : (
            <div className="vf-vazio">
              <p>Não há foto dessa combinação na vitrine agora. Pergunte pelo WhatsApp se há alguma opção no momento.</p>
              <a href={waSemFoto} target="_blank" rel="noopener noreferrer" data-wa-placement="catalog_empty" className="vc-acao">
                <WhatsAppIcon aria-hidden="true" />
                <span>Perguntar pelo WhatsApp</span>
                <ChevronRight aria-hidden="true" strokeWidth={2.4} />
              </a>
              <BotaoLigar formato="numero" local="catalog_empty" className="min-h-[46px] rounded-full px-4 text-sm" />
              <button type="button" className="vf-vazio-limpar" onClick={limpar}>
                Ver todos os filhotes
              </button>
            </div>
          )}

          {/* Até 18/11/2026 a vitrine fechava com uma faixa verde de três
              compromissos e uma barra "Seu novo amor está a uma conversa". A
              faixa repetia os pilares do topo com outras palavras, e a barra era
              mais um botão de WhatsApp logo abaixo de cartões que já têm o seu.
              Saíram as duas (crítica de design de 17/11/2026). */}
        </div>

        <div className="vf-miolo mt-10">
          <h2 className="vf-titulo">
            Um amor para chamar de seu <Heart aria-hidden="true" strokeWidth={2} />
          </h2>
          <p className="vf-subtitulo">Filhotes legítimos, saudáveis e com suporte em cada etapa.</p>
          <svg className="vf-traco" viewBox="0 0 165 14" fill="none" aria-hidden="true">
            <path d="M1 12C45 3 110 1 164 2C110 4 55 7 1 12Z" fill="#d6a748" />
          </svg>

          <ul className="vf-pilares">
            {PILARES.map(({ icone: Icone, texto }) => (
              <li key={texto}>
                <Icone aria-hidden="true" strokeWidth={1.6} />
                <span>{texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Quem olhou a vitrine e não chamou agora deixa o contato para a próxima ninhada. */}
        <AvisoDeNinhada className="mt-10" cor={filtroCor} sexo={filtroSexo} origem="vitrine" />
        <AvaliacoesRotativas className="mt-10" />
      </div>
    </>
  );
}
