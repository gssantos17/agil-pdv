import type { TipoMovimentacaoSaldo } from "../../types/enums";

export interface Cliente {
  id: number;
  nome: string;
  apelido: string | null;
  telefone: string | null;
  cpfCnpj: string | null;
  limiteCredito: number;
  saldoDevedor: number;
  saldoDisponivel: number;
  criadoEm: string;
}

export interface CriarClienteRequest {
  nome: string;
  apelido?: string | null;
  telefone?: string | null;
  cpfCnpj?: string | null;
  limiteCredito: number;
  saldoDevedor: number;
}

export interface CriarClienteSimplificadoRequest {
  nome: string;
  apelido?: string | null;
  limiteCredito: number;
}

export interface AtualizarClienteRequest {
  nome: string;
  apelido?: string | null;
  telefone?: string | null;
  cpfCnpj?: string | null;
}

export interface MovimentarSaldoClienteRequest {
  valor: number;
  tipo: TipoMovimentacaoSaldo;
  observacao?: string | null;
}

export interface MovimentacaoSaldoCliente {
  id: number;
  clienteId: number;
  usuarioId: number;
  tipo: TipoMovimentacaoSaldo;
  valor: number;
  observacao?: string | null;
  saldoAnterior: number;
  saldoPosterior: number;
  dataHora: string;
}

export interface AtualizarLimiteCreditoRequest {
  novoLimite: number;
}

export interface ListarClientesParams {
  nome?: string;
  pagina?: number;
  limite?: number;
  ordenarPor?: string;
  ascendente?: boolean;
}

export interface ClientesPaginados {
  dados: Cliente[];
  paginaAtual: number;
  totalPaginas: number;
  tamanhoPagina: number;
  totalRegistros: number;
  temPaginaAnterior: boolean;
  temProximaPagina: boolean;
}
