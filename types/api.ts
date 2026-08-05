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