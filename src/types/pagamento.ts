import type { FormaPagamento } from "./enums";

export interface CriarPagamentoRequest {
  formaPagamento: FormaPagamento;
  valor: number;
}

export interface Pagamento {
  id: number;
  formaPagamento: FormaPagamento;
  codigoFormaPagamento: string | null;
  valor: number;
}