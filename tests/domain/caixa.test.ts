import { describe, expect, it } from "vitest";

import { calcularConferenciaFechamento } from "../../src/domain/caixa/calculators";
import {
  validarFechamentoCaixa,
  validarMovimentacaoCaixa,
} from "../../src/domain/caixa/rules";

describe("fechamento de caixa", () => {
  it("calcula corretamente o saldo e a situação", () => {
    expect(calcularConferenciaFechamento(100, 100)).toEqual({
      valorEsperado: 100,
      valorContado: 100,
      diferenca: 0,
      possuiDiferenca: false,
      situacao: "correto",
    });

    expect(calcularConferenciaFechamento(100, 110)).toMatchObject({
      diferenca: 10,
      possuiDiferenca: true,
      situacao: "sobra",
    });

    expect(calcularConferenciaFechamento(100, 90)).toMatchObject({
      diferenca: -10,
      possuiDiferenca: true,
      situacao: "falta",
    });
  });

  it("aceita zero como valor contado", () => {
    expect(validarFechamentoCaixa(0, 0)).toBeUndefined();
    expect(calcularConferenciaFechamento(0, 0).situacao).toBe("correto");
  });

  it("ignora diferenças menores que um centavo na conferência", () => {
    const dentroDaTolerancia =
      calcularConferenciaFechamento(100, 100.005);

    expect(dentroDaTolerancia.diferenca).toBeCloseTo(0.005);
    expect(dentroDaTolerancia.possuiDiferenca).toBe(false);
    expect(dentroDaTolerancia.situacao).toBe("correto");
    expect(calcularConferenciaFechamento(100, 100.01).situacao).toBe("sobra");
  });

  it.each([
    [Number.NaN, 100],
    [Number.POSITIVE_INFINITY, 100],
    [Number.NEGATIVE_INFINITY, 100],
    [-0.01, 100],
    [100, Number.NaN],
    [100, Number.POSITIVE_INFINITY],
    [100, Number.NEGATIVE_INFINITY],
    [100, -0.01],
  ])(
    "rejeita valor inválido no fechamento (esperado: %s, contado: %s)",
    (valorEsperado, valorContado) => {
      expect(() =>
        validarFechamentoCaixa(valorEsperado, valorContado)
      ).toThrow();
      expect(() =>
        calcularConferenciaFechamento(valorEsperado, valorContado)
      ).toThrow();
    }
  );

  it("exige valor positivo e finito para movimentação", () => {
    expect(() => validarMovimentacaoCaixa(0)).toThrow();
    expect(() => validarMovimentacaoCaixa(-1)).toThrow();
    expect(() => validarMovimentacaoCaixa(Number.NaN)).toThrow();
    expect(() => validarMovimentacaoCaixa(0.01)).not.toThrow();
  });
});
