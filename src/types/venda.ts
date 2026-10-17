import type {
  CriarPagamentoRequest,
  Pagamento,
} from "./pagamento";

import type { StatusVenda } from "./enums";

export interface CriarItemVendaRequest {
  produtoId: number;
  quantidade: number;
}

export interface CriarVendaRequest {
  caixaId: number;
  clienteId: number | null;
  enderecoEntrega?: string | null;
  voucherCodigo?: string | null;
  itens: CriarItemVendaRequest[];
  pagamentos: CriarPagamentoRequest[];
}

export interface ItemVenda {
  id: number;
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  precoUnitarioOriginal?: number;
  percentualDescontoPromocional?: number | null;
  subtotalItem: number;
}

export interface Venda {
  id: number;
  numeroSequencial: number;
  caixaId: number;
  usuarioId: number;
  clienteId: number | null;
  nomeCliente: string | null;
  enderecoEntrega?: string | null;
  subtotal: number;
  desconto: number;
  acrescimo?: number;
  voucherCodigo?: string | null;
  voucherPercentual?: number | null;
  voucherCategoriaDescricao?: string | null;
  total: number;
  status: StatusVenda;
  dataHora: string;
  itens: ItemVenda[];
  pagamentos: Pagamento[];
}
