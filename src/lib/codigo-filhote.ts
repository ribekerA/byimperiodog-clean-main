/**
 * Código curto de cada filhote da vitrine (pedido do canil em 12/2026).
 *
 * Vai no cartão e na mensagem do WhatsApp, para a criadora saber na hora
 * qual filhote, cor e sexo a pessoa quer, mesmo que ela escreva só "oi".
 * Sai do próprio endereço (slug) do filhote, então não muda sozinho e não
 * depende de banco de dados. Ex.: spitz-alemao-anao-laranja-femea-laco-rosa → LR-F2.
 */
const CORES: ReadonlyArray<[string, string]> = [
  ["particolor", "PC"],
  ["chocotan", "CT"],
  ["chocolate", "CH"],
  ["wolf-sable", "WS"],
  ["merle", "ME"],
  ["branco", "BR"],
  ["creme", "CR"],
  ["preto", "PT"],
  ["laranja", "LR"],
];

export function codigoDoFilhote(slug: string | null | undefined): string | null {
  const s = (slug ?? "").toLowerCase();
  if (!s) return null;
  const cor = CORES.find(([nome]) => s.includes(nome))?.[1];
  const sexo = /-femea(?:-|$)/.test(s) ? "F" : /-macho(?:-|$)/.test(s) ? "M" : null;
  if (!cor || !sexo) return null;
  const numero = /-2$/.test(s) || s.endsWith("-laco-rosa") ? 2 : 1;
  return `${cor}-${sexo}${numero}`;
}
