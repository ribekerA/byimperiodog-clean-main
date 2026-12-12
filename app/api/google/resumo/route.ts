import { NextResponse } from "next/server";

import { lerResumoDoGoogle } from "@/lib/resumoDoGoogle";

// Nota e total do Google para os componentes de navegador (carrossel de
// avaliações). Cache de um dia na borda: o Google é consultado no máximo
// uma vez por dia, o que fica dentro da cota gratuita da API.
export const revalidate = 86400;

export async function GET() {
  const resumo = await lerResumoDoGoogle();
  return NextResponse.json(resumo, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" },
  });
}
