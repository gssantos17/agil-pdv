import { create } from "zustand";

import { vendaService } from "../../../services/vendaService";
import type { RegraPrecoPagamento, VoucherAplicacao } from "../../../types";

import { useAuthStore } from "../../auth/store/auth-store";
import { useCaixaStore } from "../../caixa/store/caixa-store";

import {
  type Cliente,
  type CriarPagamentoRequest,
  type FormaPagamento,
  type ProdutoPdv,
  type Venda,
} from "../../../types";

import {
  ajustarPagamentosAoTotal,
  calcularDescontoVoucher,
  calcularAcrescimosPagamento,
  calcularSubtotal,
  calcularTotalPago,
  deCentavos,
  normalizarQuantidade,
  paraCentavos,
} from "../../../domain/pdv/calculators";

import {
  validarEstoqueProduto,
  validarFinalizacaoVenda,
  validarPagamentoVenda,
  validarQuantidadeAdicional,
} from "../../../domain/pdv/rules";

import type { ItemPdv } from "../../../domain/pdv/types";

export type { ItemPdv } from "../../../domain/pdv/types";

interface PdvState {
  cliente: Cliente | null;
  enderecoEntrega: string;
  itens: ItemPdv[];
  desconto: number;
  voucher: VoucherAplicacao | null;
  regrasPrecoPagamento: RegraPrecoPagamento[];
  pagamentos: CriarPagamentoRequest[];

  loading: boolean;
  ultimaVenda: Venda | null;

  definirCliente: (cliente: Cliente | null) => void;
  definirEnderecoEntrega: (endereco: string) => void;

  adicionarProduto: (
    produto: ProdutoPdv,
    quantidade?: number
  ) => void;

  removerProduto: (produtoId: number) => void;

  alterarQuantidade: (
    produtoId: number,
    quantidade: number
  ) => void;

  definirVoucher: (voucher: VoucherAplicacao | null) => void;
  definirRegrasPrecoPagamento: (regras: RegraPrecoPagamento[]) => void;

  adicionarPagamento: (
    pagamento: CriarPagamentoRequest
  ) => void;

  removerPagamento: (
    formaPagamento: FormaPagamento
  ) => void;

  limparPagamentos: () => void;

  obterSubtotal: () => number;
  obterTotal: () => number;
  obterTotalBase: () => number;
  obterTotalPago: () => number;
  obterTroco: () => number;

  finalizarVenda: () => Promise<Venda>;

  limparVenda: () => void;
}

export const usePdvStore = create<PdvState>(
  (set, get) => ({
    cliente: null,
    enderecoEntrega: "",
    itens: [],
    desconto: 0,
    voucher: null,
    regrasPrecoPagamento: [],
    pagamentos: [],

    loading: false,
    ultimaVenda: null,

    definirCliente(cliente) {
      set({ cliente });
    },

    definirEnderecoEntrega(endereco) {
      set({ enderecoEntrega: endereco });
    },

    adicionarProduto(
      produto,
      quantidade = 1
    ) {
      const quantidadeNormalizada =
        validarQuantidadeAdicional(
          quantidade,
          produto.unidadeMedida
        );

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

        validarEstoqueProduto(
          produto,
          novaQuantidade,
          itemExistente.estoqueDisponivel
        );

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
          desconto: calcularDescontoVoucher(state.itens.map((item) => item.produtoId === produto.id ? { ...item, quantidade: novaQuantidade } : item), state.voucher),
        }));

        return;
      }

      validarEstoqueProduto(
        produto,
        quantidadeNormalizada,
        produto.estoqueAtual
      );

      const novoItem: ItemPdv = {
        produtoId: produto.id,
        categoriaId: produto.categoriaId,
        nome: produto.nome,
        codigoBarras:
          produto.codigoBarras,
        precoUnitario:
          produto.precoVenda,
        precoUnitarioOriginal: produto.precoVendaOriginal ?? produto.precoVenda,
        percentualDescontoPromocional: produto.percentualDescontoPromocional,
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
        desconto: calcularDescontoVoucher([...state.itens, novoItem], state.voucher),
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
          desconto: calcularDescontoVoucher(itens, state.voucher),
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

      validarEstoqueProduto(
        {
          id: item.produtoId,
          nome: item.nome,
          codigoBarras: item.codigoBarras,
          unidadeMedida: item.unidadeMedida,
          precoVenda: item.precoUnitario,
          estoqueAtual: item.estoqueDisponivel,
          categoriaId: item.categoriaId,
        } as ProdutoPdv,
        quantidadeNormalizada,
        item.estoqueDisponivel
      );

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
          desconto: calcularDescontoVoucher(itens, state.voucher),
        };
      });
    },

    definirVoucher(voucher) {
      set((state) => ({ voucher, desconto: calcularDescontoVoucher(state.itens, voucher) }));
    },

    definirRegrasPrecoPagamento(regrasPrecoPagamento) {
      set({ regrasPrecoPagamento });
    },

    adicionarPagamento(
      pagamento
    ) {
      validarPagamentoVenda(
        pagamento
      );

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
        paraCentavos(subtotal) -
        paraCentavos(get().desconto);

      const totalBase = deCentavos(Math.max(total, 0));
      return deCentavos(paraCentavos(totalBase) + paraCentavos(calcularAcrescimosPagamento(get().pagamentos, get().regrasPrecoPagamento)));
    },

    obterTotalBase() {
      const subtotal = calcularSubtotal(get().itens);
      return deCentavos(Math.max(paraCentavos(subtotal) - paraCentavos(get().desconto), 0));
    },

    obterTotalPago() {
      const { pagamentos, regrasPrecoPagamento } = get();
      return deCentavos(paraCentavos(calcularTotalPago(pagamentos)) + paraCentavos(calcularAcrescimosPagamento(pagamentos, regrasPrecoPagamento)));
    },

    obterTroco() {
      const totalPago =
        get().obterTotalPago();

      const totalVenda =
        get().obterTotal();

      return deCentavos(
        Math.max(
          paraCentavos(totalPago) -
            paraCentavos(totalVenda),
          0
        )
      );
    },

    async finalizarVenda() {
      const {
        cliente,
        enderecoEntrega,
        itens,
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

      const totalVenda =
        get().obterTotal();

      const totalBaseVenda =
        get().obterTotalBase();

      const totalPago =
        get().obterTotalPago();

      const caixaAberta = validarFinalizacaoVenda({
        autenticado,
        caixaAtual,
        itens,
        pagamentos,
        totalVenda,
        totalPago,
        loading: get().loading,
      });
      const pagamentosParaFinalizar =
        ajustarPagamentosAoTotal(
          pagamentos,
          totalBaseVenda
        );

      set({ loading: true });

      try {
        const venda =
          await vendaService.finalizar({
            caixaId: caixaAberta.id,
            clienteId:
              cliente?.id ?? null,
            enderecoEntrega:
              enderecoEntrega.trim() || null,
            voucherCodigo: get().voucher?.codigo ?? null,
            itens: itens.map(
              (item) => ({
                produtoId:
                  item.produtoId,
                quantidade:
                  item.quantidade,
              })
            ),
            pagamentos: pagamentosParaFinalizar,
          });

        set({
          cliente: null,
          enderecoEntrega: "",
          itens: [],
          desconto: 0,
          voucher: null,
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
        enderecoEntrega: "",
        itens: [],
        desconto: 0,
        voucher: null,
        pagamentos: [],
        loading: false,
        ultimaVenda: null,
      });
    },
  })
);
