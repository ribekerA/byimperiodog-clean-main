import Link from "next/link";

import { RESPOSTA_QUANTO_CUSTA } from "@/domain/pricing";

/**
 * Faixa curta com o preço oficial no PIX, para as páginas de conteúdo que não
 * tinham valor nenhum (pedido do usuário em 12/12/2026: "colocar preço em
 * tudo, para a pessoa não ficar perguntando"). O texto vem de
 * domain/pricing.RESPOSTA_QUANTO_CUSTA, o mesmo da home e de /lulu-da-pomerania,
 * para nenhum lugar escrever um valor à mão.
 */
export default function FaixaDePreco({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Preço do filhote"
      className={`mx-auto w-full max-w-4xl rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-zinc-800 shadow-sm sm:p-6 ${className}`}
    >
      <h2 className="text-lg font-bold text-zinc-900">Quanto custa um filhote?</h2>
      <p className="mt-2 text-sm leading-relaxed">{RESPOSTA_QUANTO_CUSTA}</p>
      <Link href="/filhotes" className="mt-3 inline-block text-sm font-semibold text-emerald-700 underline hover:text-emerald-800">
        Ver cada filhote com cor, sexo, código e preço →
      </Link>
    </section>
  );
}
