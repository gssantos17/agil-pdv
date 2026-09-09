import type { Caixa } from "../../types";

export function validarCaixaAberta(caixaAtual: Caixa | null): Caixa {
  if (!caixaAtual) {
    throw new Error("Não existe um caixa aberto.");
  }

  return caixaAtual;
}

export function validarMovimentacaoCaixa(valor: number): void {
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error("Valor da movimentação deve ser maior que zero.");
  }
}

export function validarFechamentoCaixa(
  valorEsperado: number,
  valorContado: number
): void {
  if (!Number.isFinite(valorEsperado) || !Number.isFinite(valorContado)) {
    throw new Error("Valores do fechamento devem ser numéricos.");
  }

  if (valorEsperado < 0 || valorContado < 0) {
    throw new Error("Valores do fechamento não podem ser negativos.");
  }
}
