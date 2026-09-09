import { TipoMovimentacaoSaldo } from "../../types/enums";

import type { MovimentarSaldoClienteRequest } from "../../types";

export function validarMovimentacaoSaldoCliente(
  request: MovimentarSaldoClienteRequest
): void {
  if (!Number.isFinite(request.valor) || request.valor <= 0) {
    throw new Error("Valor da movimentação deve ser maior que zero.");
  }

  if (!Object.values(TipoMovimentacaoSaldo).includes(request.tipo)) {
    throw new Error("Tipo de movimentação inválido.");
  }
}

export function validarMovimentacaoEmAndamento(
  movimentando: boolean
): void {
  if (movimentando) {
    throw new Error("Já existe uma movimentação em andamento.");
  }
}
