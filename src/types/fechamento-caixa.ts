import {
  StatusCaixa,
  StatusVenda,
  TipoMovimentacaoCaixa,
} from "./enums";

export interface ResumoFechamentoCaixa {
  caixaId: number;
  usuarioId: number;
  nomeUsuario: string;
  status: StatusCaixa;
  dataAbertura: string;
  dataFechamento: string | null;
  valorAbertura: number;

  quantidadeVendas: number;
  quantidadeVendasConcluidas: number;
  quantidadeVendasCanceladas: number;
  totalVendas: number;

  quantidadePagamentos: number;
  totalPagamentos: number;

  quantidadeMovimentacoes: number;
  totalSangrias: number;
  totalSuprimentos: number;
  totalRecebimentosFiado: number;
  totalPagamentosDespesa: number;

  valorCalculado: number;

  vendas: VendaFechamentoCaixa[];
  movimentacoes: MovimentacaoFechamentoCaixa[];
}

export interface VendaFechamentoCaixa {
  id: number;
  caixaId: number;
  numeroSequencial: number;
  usuarioId: number;
  clienteId: number | null;
  enderecoEntrega?: string | null;
  subtotal: number;
  desconto: number;
  total: number;
  status: StatusVenda;
  dataHora: string;
  pagamentos: PagamentoFechamentoCaixa[];
}

export interface PagamentoFechamentoCaixa {
  id: number;
  vendaId: number;
  codigoFormaPagamento: string;
  valor: number;
}

export interface MovimentacaoFechamentoCaixa {
  id: number;
  caixaId: number;
  usuarioId: number;
  clienteId: number | null;
  tipo: TipoMovimentacaoCaixa;
  valor: number;
  formaPagamento: string;
  observacao: string | null;
  dataHora: string;
}
