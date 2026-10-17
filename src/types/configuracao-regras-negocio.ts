export interface ConfiguracaoRegrasNegocio {
  diasVencimentoCrediario: number;
  bloquearCrediarioComAtraso: boolean;
  diasAvisoVencimento: number;
  alertarEstoqueMinimo: boolean;
  taxaEntregaPadrao: number;
  percentualMaximoVoucher: number;
  atualizadoEm: string | null;
}
