"use client";

import Image from "next/image";
import { useState } from "react";

import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { useWhatsAppLink } from "@/hooks/useWhatsAppLink";
import { buildWhatsAppLink } from "@/lib/whatsapp";

// Particolor faltava aqui. É uma das cores divulgadas e tem linha própria na
// tabela de src/domain/pricing.ts; quem procurava particolor não tinha como
// dizer isso neste formulário e caía em "Qualquer cor".
const CORES = [
  { value: "branco", label: "Branco" },
  { value: "chocolate", label: "Chocolate" },
  { value: "creme", label: "Creme" },
  { value: "laranja", label: "Laranja" },
  { value: "merle", label: "Merle" },
  { value: "particolor", label: "Particolor" },
  { value: "preto", label: "Preto" },
  { value: "qualquer", label: "Qualquer cor" },
];

export default function NinhadaAlert() {
  const [name, setName] = useState("");
  const [cor, setCor] = useState("");

  const baseWaLink =
    name.trim() && cor
      ? buildWhatsAppLink({
          // Era "quero entrar na lista de espera... me avisem quando houver
          // disponibilidade". Lista de espera é uma fila sobre estoque, e o
          // aviso era uma promessa de que alguém avisaria. O que a pessoa faz
          // aqui é contar o que procura; o retorno acontece na conversa.
          message: `Olá! Sou ${name.trim()} e procuro um Spitz Alemão Anão (Lulu da Pomerânia) ${cor === "qualquer" ? "de qualquer cor" : `da cor ${CORES.find((c) => c.value === cor)?.label ?? cor}`}. Gostaria de conhecer as opções atuais.`,
          utmSource: "site",
          utmMedium: "ninhada_alert",
          utmCampaign: "lista_espera",
          utmContent: cor,
        })
      : "#";
  const waLink = useWhatsAppLink(baseWaLink);

  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-zinc-900 px-6 py-14 sm:px-12"
      aria-labelledby="ninhada-heading"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto max-w-5xl text-center">
        {/* O título era "Seja o primeiro a saber da próxima ninhada" e o texto
            dizia que "a disponibilidade pode mudar rapidamente conforme as
            reservas". As duas frases vendiam pressa: uma prometia prioridade
            numa fila que não existe, a outra insinuava concorrência por um
            estoque que o site não publica. O que este bloco realmente faz é
            abrir uma conversa a partir da cor que a pessoa procura. */}
        {/* No Natal (src/lib/temporada.ts) o CSS troca o par so-fora/so-no-natal. */}
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
          <span className="so-fora-do-natal">Preferências</span>
          <span className="so-no-natal">Sua cartinha de Natal</span>
        </p>
        <h2 id="ninhada-heading" className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          <span className="so-fora-do-natal">Conte o que você procura</span>
          <span className="so-no-natal">Conte qual Lulu da Pomerânia você sonha ter neste Natal</span>
        </h2>
        <p className="mx-auto mt-4 max-w-3xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
          Diga a cor que você tem em mente e fale com a equipe pelo WhatsApp. É no atendimento
          que você conhece as opções atuais e tira dúvidas sobre valores e documentação.
        </p>

        <form
          className="mx-auto mt-10 max-w-4xl space-y-5"
          onSubmit={(e) => e.preventDefault()}
          aria-label="Formulário de preferências de cor"
        >
          <div className="mx-auto max-w-xl">
            <label htmlFor="ninhada-name" className="mb-1.5 block text-left text-sm font-medium text-zinc-300">
              Seu nome
            </label>
            <input
              id="ninhada-name"
              type="text"
              placeholder="Ex: Maria"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3.5 text-white placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              autoComplete="given-name"
            />
          </div>

          <fieldset>
            <legend className="sr-only">Cor preferida</legend>
            {/* 11/12/2026, a pedido: as pílulas de cor viraram cartões com a
                foto real de um filhote de cada cor (public/filhotes), para o
                painel chamar mais atenção. Nenhuma foto aqui é gerada por IA. */}
            <p className="mb-3 text-sm font-semibold text-zinc-300">Toque na cor que você sonha</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CORES.map((c) => {
                const ativa = cor === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCor(c.value)}
                    aria-pressed={ativa}
                    className={`group relative overflow-hidden rounded-2xl text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400/60 ${
                      ativa
                        ? "ring-4 ring-emerald-400 shadow-lg shadow-emerald-900/40"
                        : "ring-1 ring-zinc-700 hover:ring-2 hover:ring-emerald-500"
                    }`}
                  >
                    <Image
                      src={`/images/home/cores-natal/${c.value}.webp`}
                      alt={c.value === "qualquer" ? "Filhotes de Lulu da Pomerânia de várias cores" : `Filhote de Lulu da Pomerânia ${c.label.toLowerCase()}`}
                      width={360}
                      height={360}
                      unoptimized
                      loading="lazy"
                      className="aspect-square h-auto w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 pb-2.5 pt-8 text-base font-semibold text-white">
                      {c.label}
                    </span>
                    {ativa ? (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white" aria-hidden="true">
                        ✓
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {name.trim() && cor ? (
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="mx-auto flex min-h-[56px] w-full max-w-xl items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-6 text-lg font-semibold text-white shadow-lg transition hover:bg-emerald-700"
            >
              <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
              Falar pelo WhatsApp
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="mx-auto flex min-h-[56px] w-full max-w-xl cursor-not-allowed items-center justify-center gap-2.5 rounded-xl bg-zinc-700 px-6 text-base font-semibold text-white opacity-60 shadow-lg"
            >
              <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
              {!name.trim() ? "Preencha seu nome primeiro" : "Selecione uma cor"}
            </button>
          )}
        </form>

        {/* Prometia "apenas um aviso quando houver disponibilidade" — um SLA de
            retorno que ninguém garantiu. O formulário não cadastra nada: ele
            monta a primeira mensagem da conversa e abre o WhatsApp. */}
        <p className="mt-4 text-xs text-zinc-400">
          Nada é cadastrado aqui: o botão abre o WhatsApp com a sua mensagem já escrita.
        </p>
      </div>
    </section>
  );
}
