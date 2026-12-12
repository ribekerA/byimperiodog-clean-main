import { describe, expect, it } from "vitest";

import {
  PISO_FEMEA,
  PRECO_POR_SLUG,
  TAXAS_CARTAO,
  dividirEmParcelas,
  opcoesNoCartao,
  textoDasParcelas,
  textoNoCartao,
  totalNoCartao,
} from "@/domain/pricing";

// Regra do cartão: valor do PIX + taxa da maquininha, por conta do cliente;
// nada "sem juros". Desde 08/12/2026 as taxas são as públicas da Ton (Visa e
// Master, R$ 10 a 30 mil/mês, recebimento na hora), 1x incluído: R$ 6.500 em 12x → R$ 7.382,16, 12x de R$ 615,18.
describe("preço no cartão", () => {
  it("12x bate com a taxa da Ton", () => {
    expect(totalNoCartao(650000, 1195)).toBe(738216);
    expect(dividirEmParcelas(738216, 12)).toEqual({
      parcelas: 12,
      totalCents: 738216,
      primeiraCents: 61518,
      demaisCents: 61518,
    });
    expect(dividirEmParcelas(650000, 12)).toMatchObject({ primeiraCents: 54174, demaisCents: 54166 });
  });

  it("1x a 12x com as taxas da Ton (R$ 6.500)", () => {
    const simulador = [
      "1x de R$ 6.704,48",
      "2x de R$ 3.479,28",
      "3x (1x de R$ 2.359,95 e 2x de R$ 2.359,94)",
      "4x (1x de R$ 1.783,58 e 3x de R$ 1.783,55)",
      "5x (1x de R$ 1.440,61 e 4x de R$ 1.440,60)",
      "6x (1x de R$ 1.218,63 e 5x de R$ 1.218,59)",
      "7x (1x de R$ 1.051,38 e 6x de R$ 1.051,37)",
      "8x (1x de R$ 920,48 e 7x de R$ 920,47)",
      "9x de R$ 818,66",
      "10x (1x de R$ 737,23 e 9x de R$ 737,21)",
      "11x (1x de R$ 670,60 e 10x de R$ 670,57)",
      "12x de R$ 615,18",
    ];
    expect(opcoesNoCartao(650000).map(textoDasParcelas)).toEqual(simulador);
  });

  it("texto da fêmea no piso", () => {
    expect(textoNoCartao(PISO_FEMEA)).toBe("em até 12x no cartão");
    const doze = opcoesNoCartao(PISO_FEMEA).find((o) => o.parcelas === 12);
    expect(doze && textoDasParcelas(doze)).toBe("12x de R$ 615,18");
  });

  it("parcela sem taxa cadastrada não é oferecida", () => {
    const comTaxa = Object.entries(TAXAS_CARTAO)
      .filter(([, taxa]) => taxa !== null)
      .map(([n]) => Number(n));
    expect(opcoesNoCartao(PISO_FEMEA).map((o) => o.parcelas)).toEqual(comTaxa.sort((a, b) => a - b));
  });

  it("as parcelas somam o total e o total cobre o PIX depois da taxa", () => {
    for (const cents of Object.values(PRECO_POR_SLUG)) {
      for (const opcao of opcoesNoCartao(cents)) {
        const taxa = TAXAS_CARTAO[opcao.parcelas] as number;
        expect(opcao.primeiraCents + opcao.demaisCents * (opcao.parcelas - 1)).toBe(opcao.totalCents);
        expect(opcao.primeiraCents).toBeGreaterThanOrEqual(opcao.demaisCents);
        // Cortar no centavo pode deixar a loja até 1 centavo abaixo do PIX, como na maquininha.
        expect(Math.abs((opcao.totalCents * (10000 - taxa)) / 10000 - cents)).toBeLessThanOrEqual(1);
      }
    }
  });

  it("nunca promete sem juros nem publica o total", () => {
    for (const cents of Object.values(PRECO_POR_SLUG)) {
      expect(textoNoCartao(cents) ?? "").not.toMatch(/sem juros|total|R\$/i);
    }
  });
});
