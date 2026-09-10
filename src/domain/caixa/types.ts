import type {
  FormaPagamento,
  StatusCaixa,
  TipoMovimentacaoCaixa,
} from "../../types/enums";

export type SituacaoFechamentoCaixa =
  | "correto"
  | "sobra"
  | "falta";

export interface ConferenciaFechamentoCaixa {
  valorEsperado: number;
  valorContado: number;
  diferenca: number;
  possuiDiferenca: boolean;
  situacao: SituacaoFechamentoCaixa;
}

export interface Caixa {
  id: number;
  usuarioId: number;
  dataAbertura: string;
  dataFechamento: string | null;
  valorAbertura: number;
  valorFechamentoCalculado: number | null;
  valorFechamentoInformado: number | null;
  diferenca: number | null;
  status: StatusCaixa;
}

export interface AbrirCaixaRequest {
  valorAbertura: number;
}

export interface FecharCaixaRequest {
  valorFechamentoInformado: number;
}

export interface MovimentarCaixaRequest {
  tipo: TipoMovimentacaoCaixa;
  valor: number;
  formaPagamento: FormaPagamento;
  observacao?: string | null;
}

export interface MovimentacaoCaixa {
  id: number;
  caixaId: number;
  usuarioId: number;
  clienteId: number | null;
  tipo: TipoMovimentacaoCaixa;
  valor: number;
  formaPagamento: FormaPagamento;
  observacao: string | null;
  dataHora: string;
}
