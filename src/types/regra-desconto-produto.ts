export interface RegraDescontoProduto {
  id: number;
  nome: string;
  percentualDesconto: number;
  ativo: boolean;
  produtoIds: number[];
  produtosNomes: string[];
  criadoEm: string;
  atualizadoEm: string | null;
}

export interface SalvarRegraDescontoProduto {
  nome: string;
  percentualDesconto: number;
  ativo: boolean;
  produtoIds: number[];
}
