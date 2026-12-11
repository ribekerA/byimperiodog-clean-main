"use client";

import { useEffect, useState } from "react";

import { googleReviewSnapshot } from "@/content/google-reviews";

type Resumo = { rating: number; total: number };

/** Começa com o resumo conferido à mão e troca pelo do Google quando chega. */
export function useResumoDoGoogle(): Resumo {
  const [resumo, setResumo] = useState<Resumo>({ rating: googleReviewSnapshot.rating, total: googleReviewSnapshot.total });
  useEffect(() => {
    let vivo = true;
    fetch("/api/google/resumo")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { rating?: number; total?: number } | null) => {
        if (vivo && d && typeof d.rating === "number" && typeof d.total === "number") setResumo({ rating: d.rating, total: d.total });
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);
  return resumo;
}
