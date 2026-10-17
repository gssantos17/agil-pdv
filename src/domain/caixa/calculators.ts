import { validarFechamentoCaixa } from "./rules";

import type {
  ConferenciaFechamentoCaixa,
  SituacaoFechamentoCaixa,
} from "./types";

const TOLERANCIA_DIFERENCA = 0.009;

function calcularDiferenca(
  valorEsperado: number,
  valorContado: number
): number {
  return valorContado - valorEsperado;
}

function verificarPossuiDiferenca(
  diferenca: number
): boolean {
  return Math.abs(diferenca) > TOLERANCIA_DIFERENCA;
}

function obterSituacao(
  diferenca: number
): SituacaoFechamentoCaixa {
  const possuiDiferenca = verificarPossuiDiferenca(diferenca);

  if (!possuiDiferenca) {
    return "correto";
  }

  return diferenca > 0 ? "sobra" : "falta";
}

export function calcularConferenciaFechamento(
  valorEsperado: number,
  valorContado: number
): ConferenciaFechamentoCaixa {
  validarFechamentoCaixa(valorEsperado, valorContado);

  const diferenca = calcularDiferenca(valorEsperado, valorContado);
  const possuiDiferenca = verificarPossuiDiferenca(diferenca);

  return {
    valorEsperado,
    valorContado,
    diferenca,
    possuiDiferenca,
    situacao: obterSituacao(diferenca),
  };
}
