export const FormaPagamento = {
  Dinheiro: 1,
  Cheque: 2,
  CartaoCredito: 3,
  CartaoDebito: 4,
  Crediario: 5,
  ValeAlimentacao: 10,
  ValeRefeicao: 11,
  ValePresente: 12,
  ValeCombustivel: 13,
  BoletoBancario: 15,
  Pix: 17,
  Outros: 99,
} as const;

export type FormaPagamento =
  (typeof FormaPagamento)[keyof typeof FormaPagamento];

export const OrigemPagamento = {
  Caixa: 1,
  Banco: 2,
} as const;

export type OrigemPagamento =
  (typeof OrigemPagamento)[keyof typeof OrigemPagamento];

export const UnidadeMedida = {
  UN: 0,
  KG: 1,
  G: 2,
  CX: 3,
  FD: 4,
  LT: 5,
  ML: 6,
  M: 7,
  M2: 8,
  PCT: 9,
} as const;

export type UnidadeMedida =
  (typeof UnidadeMedida)[keyof typeof UnidadeMedida];

export const TipoMovimentacaoSaldo = {
  Debito: 1,
  Credito: 2,
} as const;

export type TipoMovimentacaoSaldo =
  (typeof TipoMovimentacaoSaldo)[keyof typeof TipoMovimentacaoSaldo];

export const TipoMovimentacaoCaixa = {
  Sangria: 1,
  Suprimento: 2,
  RecebimentoFiado: 3,
  PagamentoDespesa: 4,
} as const;

export type TipoMovimentacaoCaixa =
  (typeof TipoMovimentacaoCaixa)[keyof typeof TipoMovimentacaoCaixa];

export const StatusVenda = {
  Concluida: 1,
  Cancelada: 2,
} as const;

export type StatusVenda =
  (typeof StatusVenda)[keyof typeof StatusVenda];

export const StatusContaReceber = {
  Pendente: 1,
  Parcial: 2,
  Quitado: 3,
  Cancelada: 4,
} as const;

export type StatusContaReceber =
  (typeof StatusContaReceber)[keyof typeof StatusContaReceber];

export const StatusContaPagar = {
  Pendente: 1,
  Quitado: 2,
} as const;

export type StatusContaPagar =
  (typeof StatusContaPagar)[keyof typeof StatusContaPagar];

export const TipoContaFinanceira = {
  ContaReceber: 1,
  ContaPagar: 2,
} as const;

export type TipoContaFinanceira =
  (typeof TipoContaFinanceira)[keyof typeof TipoContaFinanceira];

export const TipoEventoFinanceiro = {
  Criada: 1,
  Pagamento: 2,
  Baixa: 3,
  Cancelada: 4,
  Ajuste: 5,
  Reabertura: 6,
} as const;

export type TipoEventoFinanceiro =
  (typeof TipoEventoFinanceiro)[keyof typeof TipoEventoFinanceiro];

export const StatusCaixa = {
  Aberto: 1,
  Fechado: 2,
} as const;

export type StatusCaixa =
  (typeof StatusCaixa)[keyof typeof StatusCaixa];

export const PerfilUsuario = {
  Administrador: 1,
  Operador: 2,
} as const;

export type PerfilUsuario =
  (typeof PerfilUsuario)[keyof typeof PerfilUsuario];

export const TipoMovimentacaoEstoque = {
  SaidaPorVenda: 1,
  EntradaPorCompra: 2,
  AjustePorPerdaAvaria: 3,
  EntradaPorCancelamentoVenda: 4,
  AjusteManualEntrada: 5,
  AjusteManualSaida: 6,
} as const;

export type TipoMovimentacaoEstoque =
  (typeof TipoMovimentacaoEstoque)[keyof typeof TipoMovimentacaoEstoque];