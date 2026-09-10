import type {
  StatusContaPagar,
  StatusContaReceber,
} from "./enums";

export interface ContaReceber {
  id: number;
  clienteId: number;
  nomeCliente?: string | null;
  vendaId?: number | null;
  descricao: string;
  valorTotal: number;
  valorPago: number;
  saldoDevedor: number;
  status: StatusContaReceber;
  dataVencimento: string;
  dataQuitacao?: string | null;
  criadoEm: string;
}

export interface ContaPagar {
  id: number;
  fornecedorId?: number | null;
  nomeFornecedor?: string | null;
  caixaId?: number | null;
  descricao: string;
  valor: number;
  status: StatusContaPagar;
  origemPagamento?: number | null;
  dataVencimento: string;
  dataPagamento?: string | null;
  criadoEm: string;
}

export interface CriarContaReceberRequest {
  clienteId: number;
  vendaId?: number | null;
  descricao: string;
  valorTotal: number;
  dataVencimento: string;
}

export interface RegistrarPagamentoContaReceberRequest {
  valorPago: number;
}

export interface CriarContaPagarRequest {
  fornecedorId?: number | null;
  caixaId?: number | null;
  descricao: string;
  valor: number;
  dataVencimento: string;
  origemPagamento?: number | null;
}

export interface BaixarContaPagarRequest {
  caixaId?: number | null;
}

export interface MovimentacaoFinanceira {
  id: number;
  tipoConta: number;
  contaId: number;
  tipoEvento: number;
  valor: number;
  observacao?: string | null;
  usuarioId?: number | null;
  saldoAnterior?: number | null;
  saldoPosterior?: number | null;
  statusAnterior?: number | null;
  statusPosterior?: number | null;
  dataHora: string;
  metadata?: string | null;
}

export interface ListarContasReceberParams {
  clienteId?: number;
  status?: number | null;
  dataInicio?: string;
  dataFim?: string;
  busca?: string;
  pagina?: number;
  limite?: number;
}

export interface ListarContasPagarParams {
  fornecedorId?: number;
  status?: number | null;
  dataInicio?: string;
  dataFim?: string;
  busca?: string;
  pagina?: number;
  limite?: number;
}
