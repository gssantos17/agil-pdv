export type SituacaoFechamentoCaixa =
  | "correto"
  | "sobra"
  | "falta";

export interface ConferenciaFechamentoCaixa {
  valorEsperado: number;
  valorContado: number;
  diferenca: number;
  possuiDiferenca: boolean;
  situacao: SituacaoFechamentoCaixa;
}

const TOLERANCIA_DIFERENCA = 0.009;

function normalizarValor(
  valor: number
): number {
  return Number.isFinite(valor)
    ? valor
    : 0;
}

function calcularDiferenca(
  valorEsperado: number,
  valorContado: number
): number {
  return (
    normalizarValor(valorContado) -
    normalizarValor(valorEsperado)
  );
}

function verificarPossuiDiferenca(
  diferenca: number
): boolean {
  return (
    Math.abs(diferenca) >
    TOLERANCIA_DIFERENCA
  );
}

function obterSituacao(
  diferenca: number
): SituacaoFechamentoCaixa {
  const possuiDiferenca =
    verificarPossuiDiferenca(
      diferenca
    );

  if (!possuiDiferenca) {
    return "correto";
  }

  return diferenca > 0
    ? "sobra"
    : "falta";
}

export function calcularConferenciaFechamento(
  valorEsperado: number,
  valorContado: number
): ConferenciaFechamentoCaixa {
  const esperado =
    normalizarValor(
      valorEsperado
    );

  const contado =
    normalizarValor(
      valorContado
    );

  const diferenca =
    calcularDiferenca(
      esperado,
      contado
    );

  const possuiDiferenca =
    verificarPossuiDiferenca(
      diferenca
    );

  return {
    valorEsperado: esperado,
    valorContado: contado,
    diferenca,
    possuiDiferenca,
    situacao:
      obterSituacao(
        diferenca
      ),
  };
}