import "server-only";

import { googleReviewSnapshot } from "@/content/google-reviews";

/**
 * Nota e total de avaliações do Perfil da Empresa, atualizados sozinhos uma
 * vez por dia pela API do Google Places (pedido do canil em 12/2026).
 *
 * Sem a chave GOOGLE_PLACES_API_KEY, ou se o Google falhar, vale o resumo
 * conferido à mão em content/google-reviews.ts. O site nunca mostra nota
 * vazia nem quebra por causa disso.
 */
export const PLACE_ID = "ChIJFwqx2DTLzpQRPZ-1dMMPGkA";
const UM_DIA_S = 60 * 60 * 24;

export type ResumoDoGoogle = { rating: number; total: number; aoVivo: boolean };

export const RESUMO_DE_RESERVA: ResumoDoGoogle = {
  rating: googleReviewSnapshot.rating,
  total: googleReviewSnapshot.total,
  aoVivo: false,
};

export async function lerResumoDoGoogle(): Promise<ResumoDoGoogle> {
  const chave = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!chave) return RESUMO_DE_RESERVA;
  try {
    const resposta = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}`, {
      headers: { "X-Goog-Api-Key": chave, "X-Goog-FieldMask": "rating,userRatingCount" },
      next: { revalidate: UM_DIA_S },
      signal: AbortSignal.timeout(5000),
    });
    if (!resposta.ok) return RESUMO_DE_RESERVA;
    const dados = (await resposta.json()) as { rating?: unknown; userRatingCount?: unknown };
    const rating = Number(dados.rating);
    const total = Number(dados.userRatingCount);
    // Total menor que o já conferido indica resposta estranha: fica a reserva.
    if (!(rating >= 1 && rating <= 5) || !Number.isInteger(total) || total < RESUMO_DE_RESERVA.total) {
      return RESUMO_DE_RESERVA;
    }
    return { rating: Math.round(rating * 10) / 10, total, aoVivo: true };
  } catch {
    return RESUMO_DE_RESERVA;
  }
}
