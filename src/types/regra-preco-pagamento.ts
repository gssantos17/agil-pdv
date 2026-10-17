import type { FormaPagamento } from "./enums";

export interface RegraPrecoPagamento {
  id: number;
  formaPagamento: FormaPagamento;
  percentualAcrescimo: number;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string | null;
}

export interface RegraPrecoPagamentoRequest {
  formaPagamento: FormaPagamento;
  percentualAcrescimo: number;
  ativo: boolean;
}
