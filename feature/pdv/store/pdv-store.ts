import { create } from "zustand";

import { vendaService } from "../../../services/vendaService";

import { useAuthStore } from "../../auth/store/auth-store";
import { useCaixaStore } from "../../caixa/store/caixa-store";

import {
  UnidadeMedida,
  type Cliente,
  type CriarPagamentoRequest,
  type FormaPagamento,
  type ProdutoPdv,
  type Venda,
} from "../../../types";

function obterPassoQuantidade(
  unidadeMedida: UnidadeMedida
): number {
  return unidadeMedida === UnidadeMedida.KG
    ? 0.001
    : 1;
}

function obterCasasDecimais(
  unidadeMedida: UnidadeMedida
): number {
  return unidadeMedida === UnidadeMedida.KG
    ? 3
    : 0;
}

function normalizarQuantidade(
  quantidade: number,
  unidadeMedida: UnidadeMedida
): number {
  return Number(
    quantidade.toFixed(
      obterCasasDecimais(unidadeMedida)
    )
  );
}

export interface ItemPdv {
  produtoId: number;
  nome: string;
  codigoBarras: string | null;
  precoUnitario: number;
  unidadeMedida: UnidadeMedida;
  quantidade: number;
  estoqueDisponivel: number;
}

interface PdvState {
  cliente: Cliente | null;
  itens: ItemPdv[];
  desconto: number;
  pagamentos: CriarPagamentoRequest[];

  loading: boolean;
  ultimaVenda: Venda | null;

  definirCliente: (cliente: Cliente | null) => void;

  adicionarProduto: (
    produto: ProdutoPdv,
    quantidade?: number
  ) => void;

  removerProduto: (produtoId: number) => void;

  alterarQuantidade: (
    produtoId: number,
    quantidade: number
  ) => void;

  definirDesconto: (desconto: number) => void;

  adicionarPagamento: (
    pagamento: CriarPagamentoRequest
  ) => void;

  removerPagamento: (
    formaPagamento: FormaPagamento
  ) => void;

  limparPagamentos: () => void;

  obterSubtotal: () => number;
  obterTotal: () => number;
  obterTotalPago: () => number;
  obterTroco: () => number;

  finalizarVenda: () => Promise<Venda>;

  limparVenda: () => void;
}

const calcularSubtotal = (
  itens: ItemPdv[]
): number =>
  itens.reduce(
    (total, item) =>
      total +
      item.precoUnitario * item.quantidade,
    0
  );

const calcularTotalPago = (
  pagamentos: CriarPagamentoRequest[]
): number =>
  pagamentos.reduce(
    (total, pagamento) =>
      total + pagamento.valor,
    0
  );

const limitarDescontoAoSubtotal = (
  desconto: number,
  itens: ItemPdv[]
): number => {
  const subtotal = calcularSubtotal(itens);

  return Math.min(desconto, subtotal);
};

export const usePdvStore = create<PdvState>(
  (set, get) => ({
    cliente: null,
    itens: [],
    desconto: 0,
    pagamentos: [],

    loading: false,
    ultimaVenda: null,

    definirCliente(cliente) {
      set({ cliente });
    },

    adicionarProduto(
      produto,
      quantidade = 1
    ) {
      const passoPadrao =
        obterPassoQuantidade(
          produto.unidadeMedida
        );

      const quantidadeMinima =
        Math.max(
          quantidade,
          passoPadrao
        );

      const quantidadeNormalizada =
        normalizarQuantidade(
          quantidadeMinima,
          produto.unidadeMedida
        );

      if (quantidadeNormalizada <= 0) {
        throw new Error(
          "A quantidade do produto deve ser maior que zero."
        );
      }

      const itemExistente =
        get().itens.find(
          (item) =>
            item.produtoId === produto.id
        );

      if (itemExistente) {
        const novaQuantidade =
          normalizarQuantidade(
            itemExistente.quantidade +
              quantidadeNormalizada,
            itemExistente.unidadeMedida
          );

        if (
          novaQuantidade >
          itemExistente.estoqueDisponivel
        ) {
          throw new Error(
            `Estoque insuficiente para o produto ${produto.nome}.`
          );
        }

        set((state) => ({
          itens: state.itens.map(
            (item) =>
              item.produtoId ===
              produto.id
                ? {
                    ...item,
                    quantidade:
                      novaQuantidade,
                  }
                : item
          ),
        }));

        return;
      }

      if (
        quantidadeNormalizada >
        produto.estoqueAtual
      ) {
        throw new Error(
          `Estoque insuficiente para o produto ${produto.nome}.`
        );
      }

      const novoItem: ItemPdv = {
        produtoId: produto.id,
        nome: produto.nome,
        codigoBarras:
          produto.codigoBarras,
        precoUnitario:
          produto.precoVenda,
        unidadeMedida:
          produto.unidadeMedida,
        quantidade:
          quantidadeNormalizada,
        estoqueDisponivel:
          produto.estoqueAtual,
      };

      set((state) => ({
        itens: [
          ...state.itens,
          novoItem,
        ],
      }));
    },

    removerProduto(produtoId) {
      set((state) => {
        const itens =
          state.itens.filter(
            (item) =>
              item.produtoId !==
              produtoId
          );

        return {
          itens,
          desconto:
            limitarDescontoAoSubtotal(
              state.desconto,
              itens
            ),
        };
      });
    },

    alterarQuantidade(
      produtoId,
      quantidade
    ) {
      const item = get().itens.find(
        (itemAtual) =>
          itemAtual.produtoId ===
          produtoId
      );

      if (!item) {
        throw new Error(
          "Produto não encontrado na venda."
        );
      }

      const quantidadeNormalizada =
        normalizarQuantidade(
          quantidade,
          item.unidadeMedida
        );

      if (
        quantidadeNormalizada <= 0
      ) {
        get().removerProduto(
          produtoId
        );

        return;
      }

      if (
        quantidadeNormalizada >
        item.estoqueDisponivel
      ) {
        throw new Error(
          `Estoque insuficiente para o produto ${item.nome}.`
        );
      }

      set((state) => {
        const itens =
          state.itens.map(
            (itemAtual) =>
              itemAtual.produtoId ===
              produtoId
                ? {
                    ...itemAtual,
                    quantidade:
                      quantidadeNormalizada,
                  }
                : itemAtual
          );

        return {
          itens,
          desconto:
            limitarDescontoAoSubtotal(
              state.desconto,
              itens
            ),
        };
      });
    },

    definirDesconto(desconto) {
      if (desconto < 0) {
        throw new Error(
          "O desconto não pode ser menor que zero."
        );
      }

      const subtotal =
        get().obterSubtotal();

      if (desconto > subtotal) {
        throw new Error(
          "O desconto não pode ser maior que o subtotal."
        );
      }

      set({ desconto });
    },

    adicionarPagamento(
      pagamento
    ) {
      if (pagamento.valor <= 0) {
        throw new Error(
          "O valor do pagamento deve ser maior que zero."
        );
      }

      const pagamentoExistente =
        get().pagamentos.some(
          (item) =>
            item.formaPagamento ===
            pagamento.formaPagamento
        );

      if (pagamentoExistente) {
        set((state) => ({
          pagamentos:
            state.pagamentos.map(
              (item) =>
                item.formaPagamento ===
                pagamento.formaPagamento
                  ? pagamento
                  : item
            ),
        }));

        return;
      }

      set((state) => ({
        pagamentos: [
          ...state.pagamentos,
          pagamento,
        ],
      }));
    },

    removerPagamento(
      formaPagamento
    ) {
      set((state) => ({
        pagamentos:
          state.pagamentos.filter(
            (pagamento) =>
              pagamento.formaPagamento !==
              formaPagamento
          ),
      }));
    },

    limparPagamentos() {
      set({
        pagamentos: [],
      });
    },

    obterSubtotal() {
      return calcularSubtotal(
        get().itens
      );
    },

    obterTotal() {
      const subtotal =
        calcularSubtotal(
          get().itens
        );

      const total =
        subtotal - get().desconto;

      return Math.max(total, 0);
    },

    obterTotalPago() {
      return calcularTotalPago(
        get().pagamentos
      );
    },

    obterTroco() {
      const totalPago =
        get().obterTotalPago();

      const totalVenda =
        get().obterTotal();

      return Math.max(
        totalPago - totalVenda,
        0
      );
    },

    async finalizarVenda() {
      if (get().loading) {
        throw new Error(
          "A venda já está sendo finalizada."
        );
      }

      const {
        cliente,
        itens,
        desconto,
        pagamentos,
      } = get();

      const autenticado =
        useAuthStore
          .getState()
          .autenticado;

      const caixaAtual =
        useCaixaStore
          .getState()
          .caixaAtual;

      if (!autenticado) {
        throw new Error(
          "Não existe um usuário autenticado."
        );
      }

      if (!caixaAtual) {
        throw new Error(
          "Não existe um caixa aberto."
        );
      }

      if (itens.length === 0) {
        throw new Error(
          "Adicione pelo menos um produto à venda."
        );
      }

      if (pagamentos.length === 0) {
        throw new Error(
          "Informe pelo menos uma forma de pagamento."
        );
      }

      const totalVenda =
        get().obterTotal();

      const totalPago =
        get().obterTotalPago();

      if (totalPago < totalVenda) {
        throw new Error(
          "O valor pago é menor que o total da venda."
        );
      }

      set({ loading: true });

      try {
        const venda =
          await vendaService.finalizar({
            caixaId: caixaAtual.id,
            clienteId:
              cliente?.id ?? null,
            desconto,
            itens: itens.map(
              (item) => ({
                produtoId:
                  item.produtoId,
                quantidade:
                  item.quantidade,
              })
            ),
            pagamentos,
          });

        set({
          cliente: null,
          itens: [],
          desconto: 0,
          pagamentos: [],
          ultimaVenda: venda,
        });

        return venda;
      } finally {
        set({ loading: false });
      }
    },

    limparVenda() {
      set({
        cliente: null,
        itens: [],
        desconto: 0,
        pagamentos: [],
        loading: false,
        ultimaVenda: null,
      });
    },
  })
);