import {
  type CriarPagamentoRequest,
  type ProdutoPdv,
  type VoucherAplicacao,
  FormaPagamento,
  UnidadeMedida,
} from "../../types";

import {
  normalizarQuantidade,
  paraCentavos,
  obterPassoQuantidade,
} from "./calculators";

import type { ItemPdv } from "./types";

export function pagamentoPermitidoPorVoucher(
  voucher: Pick<VoucherAplicacao, "formasPagamento"> | null,
  formaPagamento: FormaPagamento,
): boolean {
  return !voucher || voucher.formasPagamento.includes(formaPagamento);
}

export function validarQuantidadeAdicional(
  quantidade: number,
  unidadeMedida: UnidadeMedida
): number {
  const passoPadrao = obterPassoQuantidade(unidadeMedida);
  const quantidadeMinima = Math.max(quantidade, passoPadrao);

  return normalizarQuantidade(quantidadeMinima, unidadeMedida);
}

export function validarEstoqueProduto(
  produto: ProdutoPdv,
  quantidade: number,
  estoqueDisponivel: number
): void {
  if (quantidade <= 0) {
    throw new Error("A quantidade do produto deve ser maior que zero.");
  }

  if (quantidade > estoqueDisponivel) {
    throw new Error(
      `Estoque insuficiente para o produto ${produto.nome}.`
    );
  }
}

export function validarDescontoVenda(
  desconto: number,
  subtotal: number
): void {
  if (desconto < 0) {
    throw new Error("O desconto não pode ser menor que zero.");
  }

  if (desconto > subtotal) {
    throw new Error("O desconto não pode ser maior que o subtotal.");
  }
}

export function validarPagamentoVenda(
  pagamento: CriarPagamentoRequest
): void {
  if (!Number.isFinite(pagamento.valor) || pagamento.valor <= 0) {
    throw new Error("O valor do pagamento deve ser maior que zero.");
  }
}

export function validarFinalizacaoVenda(params: {
  autenticado: boolean;
  caixaAtual: { id: number } | null;
  itens: ItemPdv[];
  pagamentos: CriarPagamentoRequest[];
  totalVenda: number;
  totalPago: number;
  loading: boolean;
}): { id: number } {
  if (params.loading) {
    throw new Error("A venda já está sendo finalizada.");
  }

  if (!params.autenticado) {
    throw new Error("Não existe um usuário autenticado.");
  }

  if (!params.caixaAtual) {
    throw new Error("Não existe um caixa aberto.");
  }

  if (params.itens.length === 0) {
    throw new Error("Adicione pelo menos um produto à venda.");
  }

  if (params.pagamentos.length === 0) {
    throw new Error("Informe pelo menos uma forma de pagamento.");
  }

  if (
    paraCentavos(params.totalPago) <
    paraCentavos(params.totalVenda)
  ) {
    throw new Error("O valor pago é menor que o total da venda.");
  }

  return params.caixaAtual;
}
