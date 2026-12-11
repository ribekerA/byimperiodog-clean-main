"use client";

import { GOOGLE_REVIEWS_URL } from "@/domain/config";
import { useResumoDoGoogle } from "@/hooks/useResumoDoGoogle";

/** Nota e total do Google, atualizados uma vez por dia (com reserva conferida à mão). */
export default function GoogleReviewsSection({ compact = false }: { compact?: boolean }) {
  const googleReviewSnapshot = useResumoDoGoogle();
  if (compact) return (
    <div data-google-review-summary="compact" className="flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-white/25 bg-zinc-950/75 px-4 py-2 text-sm text-white">
      <a href="#family-stories-heading" className="inline-flex min-h-11 flex-wrap items-center justify-center gap-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        <span aria-hidden="true" className="text-amber-400">★</span>
        <strong>{googleReviewSnapshot.rating.toLocaleString("pt-BR")} / 5</strong>
        <span>· {googleReviewSnapshot.total} avaliações no Google</span>
        <span className="sr-only"> — ver avaliações nesta página</span>
      </a>
      <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Conferir no Google<span className="sr-only"> (abre em nova aba)</span></a>
    </div>
  );
  return (
    <aside aria-labelledby="google-reviews-heading" className="nota-destaque px-6 py-8 text-center lg:mt-16">
        <h3 id="google-reviews-heading" className="text-lg font-bold" style={{ color: "#0a3420" }}>Resumo das avaliações</h3>
        <p className="mt-3 flex items-baseline justify-center gap-2"><span className="nota-destaque-numero text-8xl tracking-tighter">{googleReviewSnapshot.rating.toLocaleString("pt-BR")}</span><span className="text-base font-semibold" style={{ color: "#4a5a50" }}>/ 5</span></p>
        <div role="img" aria-label={`${googleReviewSnapshot.rating.toLocaleString("pt-BR")} de 5 estrelas`} className="nota-destaque-estrelas relative mt-2 inline-block text-4xl leading-none tracking-tight">
          <span aria-hidden="true" className="text-zinc-200">★★★★★</span>
          <span aria-hidden="true" className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-[#fbbc04]" style={{ width: `${googleReviewSnapshot.rating / 5 * 100}%` }}>★★★★★</span>
        </div>
        <p className="mt-3 text-base font-bold" style={{ color: "#1f2a24" }}>{googleReviewSnapshot.total} avaliações no Google</p>
        <div role="img" aria-label="Google" className="mt-4 text-4xl font-semibold tracking-tight">
          <span aria-hidden="true"><span className="text-[#4285f4]">G</span><span className="text-[#ea4335]">o</span><span className="text-[#fbbc05]">o</span><span className="text-[#4285f4]">g</span><span className="text-[#34a853]">l</span><span className="text-[#ea4335]">e</span></span>
        </div>
        <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--accent)] px-4 py-3 text-center text-sm font-semibold text-[var(--accent-foreground)] hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">Ver avaliações no Google <span className="sr-only">(abre em nova aba)</span></a>
    </aside>
  );
}
