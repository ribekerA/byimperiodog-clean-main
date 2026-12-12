// Utilidades de normalização relacionadas a posts do blog extraídas de route handlers
// Mantém funções puras e testáveis.

export function normalizeTags(input: unknown): string[] {
  if (!input) return [];
  if (Array.isArray(input)) {
    return Array.from(new Set(input.map((item) => String(item).trim().toLowerCase()).filter(Boolean)));
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
  }
  return [];
}

export function sanitizeCategory(value: unknown): string | null {
  if (!value) return null;
  const str = String(value).trim();
  return str ? str : null;
}

/**
 * Capa de post do banco gravada com o endereço completo do próprio site
 * ("https://byimperiodog.com.br/images/..."). O otimizador de imagem busca esse
 * endereço, recebe o redirecionamento para o www e devolve erro: o card ficava
 * sem capa, só com o texto alternativo. Endereço do próprio site vira caminho
 * local; qualquer outro passa como veio.
 */
export function capaLocal(url: string | null | undefined): string | null {
  if (!url) return null;
  return url.replace(/^https?:\/\/(www\.)?byimperiodog\.com\.br(?=\/)/i, "");
}
