"use client";

import { CircleCheck, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";

import { SimuladorDeParcelas } from "@/components/catalog/SimuladorDeParcelas";
import BotaoLigar from "@/components/common/BotaoLigar";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { partesDoPrecoDaVitrine, textoAPartirDeNoPix } from "@/domain/pricing";
import { useWhatsAppLink } from "@/hooks/useWhatsAppLink";
import { descricaoDoFilhote, perguntarPeloFilhote } from "@/lib/nome-do-filhote";
import { capaDoCartao, focoDaFoto } from "@/lib/photo-focus";
import { buildWhatsAppLink } from "@/lib/whatsapp";

// Cartão horizontal de /filhotes, no desenho aprovado em 06/11/2026. As outras
// páginas continuam com StaticPuppyCard.
//
// O selo diz "Disponível agora" em todos os cartões por decisão do canil em
// 18/11/2026, que confirmou os 10 da vitrine como disponíveis. Quando um for
// vendido, tire-o da vitrine para o selo não ficar errado.

type Props = {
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
};

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

// O botão fala do filhote da foto ("Perguntar pela Branca"): o texto sai de
// perguntarPeloFilhote, o mesmo dos outros botões de filhote do site.

export default function CartaoDaVitrine({ slug, name, cardTitle, color, cor, sex, gender, priceCents, price_cents, images }: Props) {
  const corLabel = capitalizar(cor ?? color ?? "");
  const sexRaw = sex ?? gender ?? "";
  const femea = sexRaw === "female" || sexRaw === "femea";
  const sexLabel = femea ? "Fêmea" : sexRaw === "male" || sexRaw === "macho" ? "Macho" : "";
  const price = priceCents ?? price_cents;
  const partes = price ? partesDoPrecoDaVitrine(price) : null;
  const foto = images.find((img) => !img.endsWith(".mp4")) ?? images[0];
  const capa = capaDoCartao(foto);

  const baseWaLink = useMemo(
    () =>
      buildWhatsAppLink({
        message: `Olá! Vi no site a galeria de ${cardTitle ?? `${corLabel} ${sexLabel}`} e gostaria de conhecer as opções atuais.`,
        utmSource: "site",
        utmMedium: "catalog_card",
        utmCampaign: "filhote_card",
        utmContent: slug,
      }),
    [cardTitle, corLabel, sexLabel, slug],
  );
  const waLink = useWhatsAppLink(baseWaLink);

  // Desenho editorial de 11/12/2026: foto quadrada grande em cima, depois raça,
  // cor e sexo, disponibilidade e preço. WhatsApp é a ação principal; telefone
  // e "Ver o filhote" ficam lado a lado, como ações secundárias.
  return (
    <article className="vc vc2">
      <div className="vc-corpo">
        <div className="vc-midia">
        <Link href={`/filhotes/${slug}`} tabIndex={-1} aria-hidden="true" className="vc-foto">
          {foto && (
            <Image
              src={capa ?? foto}
              fill
              sizes="(min-width: 1280px) 420px, (min-width: 700px) 46vw, 94vw"
              quality={75}
              // O link em volta é aria-hidden (o título do cartão já leva à página),
              // então o leitor de tela não ouve isto duas vezes. O texto existe para
              // a busca de imagens, que ignorava 13 das 14 fotos da vitrine.
              alt={descricaoDoFilhote(name, corLabel, sexLabel)}
              className="object-cover"
              style={capa ? undefined : { objectPosition: focoDaFoto(foto) }}
            />
          )}
        </Link>
          <p className="vc-selo">
            <CircleCheck aria-hidden="true" strokeWidth={2.2} />
            <span>Disponível agora</span>
          </p>
        </div>

        {/* data-wa-safe-zone: no celular a bolha do WhatsApp cobria o nome e o
            preço do cartão (auditoria de UX de 17/11/2026); sobre o texto ela sai da frente. */}
        <div data-wa-safe-zone className="vc-painel">
          <h3 className="vc-nome">
            <Link href={`/filhotes/${slug}`} aria-label={`Ver galeria e detalhes de ${name}`}>
              <span className="vc-nome-raca">Spitz Alemão Anão</span>{" "}
              <span className="vc-nome-ref">{cardTitle ?? `${corLabel} • ${sexLabel}`}</span>{" "}
              <span className="vc-nome-lulu">(Lulu da Pomerânia)</span>
            </Link>
          </h3>
          {/* 12/12/2026: código é interno, só vai na mensagem do WhatsApp. */}

          {/* Os {" "} não são enfeite: sem eles o texto vira "A partir deR$ 4.500no Pix"
              e o portão e2e de smoke.spec.ts não encontra a frase. */}
          {price && partes ? (
            <p className="vc-preco" aria-label={textoAPartirDeNoPix(price)}>
              <span className="vc-preco-prefixo">{partes.prefixo}</span>{" "}
              <span className="vc-preco-caixa">
                <strong>{partes.valor}</strong> <span>{partes.sufixo}</span>
              </span>
            </p>
          ) : (
            <p className="vc-preco">
              <span className="vc-preco-caixa"><strong>Sob consulta</strong></span>
            </p>
          )}
          {/* "Ver parcelas": o mesmo simulador da ficha do filhote (25/11/2026). */}
          {price ? <SimuladorDeParcelas priceCents={price} className="vc-parcelas" rotulo={name} /> : null}
        </div>
      </div>

      <div className="vc-acoes-linha">
      <a
        href={waLink}
        data-wa-placement="puppy_card"
        data-wa-puppy={slug}
        data-wa-ref={[corLabel, sexLabel].filter(Boolean).join(" · ")}
        rel="noreferrer"
        target="_blank"
        className="vc-acao"
        aria-label={`${perguntarPeloFilhote(corLabel, sexLabel)}, ${sexLabel}, no WhatsApp`}
      >
        <WhatsAppIcon aria-hidden="true" />
        <span>{perguntarPeloFilhote(corLabel, sexLabel)}</span>
        <ChevronRight aria-hidden="true" strokeWidth={2.4} />
      </a>
      </div>

      <div className="vc-secundarias">
        <BotaoLigar formato="so-numero" local="puppy_card" className="vc-ligar" />
        {/* Botão para abrir a ficha do filhote, pedido em 26/11/2026. */}
        <Link href={`/filhotes/${slug}`} className="vc-ver" aria-label={`Ver o filhote: ${name}`}>
          Saiba mais
        </Link>
      </div>
    </article>
  );
}
