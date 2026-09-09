import {
  UnidadeMedida,
  type CriarPagamentoRequest,
} from "../../types";

import type { ItemPdv } from "./types";

export function obterPassoQuantidade(
  unidadeMedida: UnidadeMedida
): number {
  return unidadeMedida === UnidadeMedida.KG ? 0.001 : 1;
}

export function obterCasasDecimais(
  unidadeMedida: UnidadeMedida
): number {
  return unidadeMedida === UnidadeMedida.KG ? 3 : 0;
}

export function normalizarQuantidade(
  quantidade: number,
  unidadeMedida: UnidadeMedida
): number {
  return Number(
    quantidade.toFixed(obterCasasDecimais(unidadeMedida))
  );
}

export function calcularSubtotal(
  itens: Array<Pick<ItemPdv, "precoUnitario" | "quantidade">>
): number {
  return itens.reduce(
    (total, item) => total + item.precoUnitario * item.quantidade,
    0
  );
}

export function calcularTotalPago(
  pagamentos: Array<Pick<CriarPagamentoRequest, "valor">>
): number {
  return pagamentos.reduce(
    (total, pagamento) => total + pagamento.valor,
    0
  );
}

export function limitarDescontoAoSubtotal(
  desconto: number,
  itens: Array<Pick<ItemPdv, "precoUnitario" | "quantidade">>
): number {
  return Math.min(desconto, calcularSubtotal(itens));
}
