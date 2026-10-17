import type { FormaPagamento } from "./enums";

export interface Voucher {
  id: number;
  codigo: string;
  categoriaId: number | null;
  categoriaDescricao: string;
  percentual: number;
  ativo: boolean;
  validoDe: string | null;
  validoAte: string | null;
  limiteUsos: number | null;
  quantidadeUsos: number;
  formasPagamento: FormaPagamento[];
}

export interface VoucherRequest {
  codigo: string;
  categoriaId: number | null;
  percentual: number;
  validoDe: string | null;
  validoAte: string | null;
  limiteUsos: number | null;
  ativo?: boolean;
  formasPagamento: FormaPagamento[];
}

export interface ItemValidacaoVoucher {
  produtoId: number;
  quantidade: number;
}

export interface VoucherAplicacao {
  voucherId: number;
  codigo: string;
  categoriaId: number | null;
  categoriaDescricao: string;
  percentual: number;
  subtotalElegivel: number;
  valorDesconto: number;
  formasPagamento: FormaPagamento[];
}

