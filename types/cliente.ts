import type { TipoMovimentacaoSaldo } from "./enums";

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
  limiteCredito: number;
}

export interface MovimentarSaldoClienteRequest {
  valor: number;
  tipo: TipoMovimentacaoSaldo;
}

export interface AtualizarLimiteCreditoRequest {
  novoLimite: number;
}