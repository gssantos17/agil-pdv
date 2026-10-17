export interface ApiResponse<T> {
  codigoStatus: number;
  sucesso: boolean;
  mensagem: string | null;
  dataHora: string;
  dados: T;
}

export interface ApiResponsePaginada<T> extends ApiResponse<T[]> {
  paginaAtual: number;
  totalPaginas: number;
  tamanhoPagina: number;
  totalRegistros: number;
  temPaginaAnterior: boolean;
  temProximaPagina: boolean;
}

export type ApiResponsePaginadaComResumo<T, TResumo> = ApiResponse<{
    paginacao: {
      itens: T[];
      paginaAtual: number;
      totalPaginas: number;
      tamanhoPagina: number;
      totalRegistros: number;
      temPaginaAnterior: boolean;
      temProximaPagina: boolean;
    };
    resumo: TResumo;
  }>;