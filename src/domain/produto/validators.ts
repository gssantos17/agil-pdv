type ProdutoBasico = {
  nome: string;
  precoVenda: number;
};

export function validarProdutoProduto(
  produto: ProdutoBasico
): void {
  if (!produto.nome?.trim()) {
    throw new Error("Nome do produto é obrigatório.");
  }

  if (produto.precoVenda <= 0) {
    throw new Error("Preço de venda deve ser maior que zero.");
  }
}

export function validarMovimentacaoEstoque(
  quantidade: number,
  estoqueDisponivel?: number
): void {
  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    throw new Error("Quantidade deve ser maior que zero.");
  }

  if (
    estoqueDisponivel !== undefined &&
    quantidade > estoqueDisponivel
  ) {
    throw new Error("Estoque insuficiente.");
  }
}

export function validarQuantidadeMovimentacaoEstoque(
  quantidade: number
): void {
  validarMovimentacaoEstoque(quantidade);
}

export function validarQuantidadeSaidaEstoque(
  quantidade: number,
  estoqueDisponivel: number
): void {
  validarMovimentacaoEstoque(quantidade, estoqueDisponivel);
}
