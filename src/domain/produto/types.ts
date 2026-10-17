import type {
  TipoMovimentacaoEstoque,
  UnidadeMedida,
} from "../../types/enums";

export interface Produto {
  id: number;
  nome: string;
  codigoBarras: string | null;
  categoriaId: number;
  categoriaDescricao: string;
  precoCusto: number;
  precoVenda: number;
  unidadeMedida: UnidadeMedida;
  estoqueAtual: number;
  estoqueMinimo: number;
  ncm: string | null;
  cest: string | null;
  cfopPadrao: string | null;
  origem: string | null;
  ativo: boolean;
}

export interface ProdutoPdv {
  id: number;
  nome: string;
  codigoBarras: string | null;
  categoriaId?: number;
  precoVenda: number;
  precoVendaOriginal?: number | null;
  percentualDescontoPromocional?: number | null;
  unidadeMedida: UnidadeMedida;
  estoqueAtual: number;
}

export interface CriarProdutoRequest {
  nome: string;
  codigoBarras: string | null;
  categoriaId: number;
  precoCusto: number;
  precoVenda: number;
  unidadeMedida: UnidadeMedida;
  estoqueAtual: number;
  estoqueMinimo: number;
  ncm: string | null;
  cest: string | null;
  cfopPadrao: string | null;
  origem: string | null;
}

export interface AtualizarProdutoRequest {
  nome: string;
  codigoBarras: string | null;
  categoriaId: number;
  precoCusto: number;
  precoVenda: number;
  unidadeMedida: UnidadeMedida;
  estoqueAtual: number;
  estoqueMinimo: number;
  ncm: string | null;
  cest: string | null;
  cfopPadrao: string | null;
  origem: string | null;
}

export interface ListarProdutosParams {
  nome?: string;
  categoriaId?: number;
  ativo?: boolean;
  pagina?: number;
  limite?: number;
  ordenarPor?: string;
  ascendente?: boolean;
}

export interface ProdutosPaginados {
  dados: Produto[];
  paginaAtual: number;
  totalPaginas: number;
  tamanhoPagina: number;
  totalRegistros: number;
  temPaginaAnterior: boolean;
  temProximaPagina: boolean;
  resumo: ProdutoResumo;
}

export interface AlterarStatusProdutoRequest {
  ativo: boolean;
}

export interface EntradaEstoqueRequest {
  quantidade: number;
  tipo: TipoMovimentacaoEstoque;
  novoPrecoCusto?: number | null;
  novoPrecoVenda?: number | null;
  observacao?: string | null;
}

export interface SaidaEstoqueRequest {
  quantidade: number;
  tipo: TipoMovimentacaoEstoque;
  observacao?: string | null;
}

export interface ProdutoResumo {
  ativos: number;
  estoqueBaixo: number;
  valorEstoque: number;
}

