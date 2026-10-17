import axios from "axios";
import { create } from "zustand";

import {
  validarCaixaAberta,
  validarMovimentacaoCaixa,
  validarValorFechamentoCaixa,
} from "../../../domain/caixa/rules";
import { caixaService } from "../../../services/caixaService";

import type {
  AbrirCaixaRequest,
  Caixa,
  FecharCaixaRequest,
  MovimentacaoCaixa,
  MovimentarCaixaRequest,
} from "../../../types";

interface CaixaState {
  caixaAtual: Caixa | null;

  movimentacoes: MovimentacaoCaixa[];
  movimentacoesCaixaId: number | null;

  loading: boolean;
  loadingMovimentacoes: boolean;
  movimentando: boolean;

  buscarCaixaAberto: () => Promise<void>;
  buscarMovimentacoes: () => Promise<void>;
  abrir: (request: AbrirCaixaRequest) => Promise<void>;
  fechar: (request: FecharCaixaRequest) => Promise<void>;
  movimentar: (request: MovimentarCaixaRequest) => Promise<void>;
  limpar: () => void;
}

export const useCaixaStore = create<CaixaState>((set, get) => ({
  caixaAtual: null,

  movimentacoes: [],
  movimentacoesCaixaId: null,

  loading: false,
  loadingMovimentacoes: false,
  movimentando: false,

  async buscarCaixaAberto() {
    const { loading } = get();

    if (loading) {
      return;
    }

    set({ loading: true });

    try {
      const caixa = await caixaService.buscarAberto();

      if (!caixa) {
        set({
          caixaAtual: null,
          movimentacoes: [],
          movimentacoesCaixaId: null,
        });

        return;
      }

      set((state) => {
        const mudouCaixa = state.caixaAtual?.id !== caixa.id;

        return {
          caixaAtual: caixa,

          ...(mudouCaixa
            ? {
                movimentacoes: [],
                movimentacoesCaixaId: null,
              }
            : {}),
        };
      });
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404
      ) {
        set({
          caixaAtual: null,
          movimentacoes: [],
          movimentacoesCaixaId: null,
        });

        return;
      }

      throw error;
    } finally {
      set({ loading: false });
    }
  },

  async buscarMovimentacoes() {
    const {
      caixaAtual,
      loadingMovimentacoes,
      movimentacoesCaixaId,
    } = get();

    if (!caixaAtual) {
      set({
        movimentacoes: [],
        movimentacoesCaixaId: null,
      });

      return;
    }

    if (loadingMovimentacoes) {
      return;
    }

    if (movimentacoesCaixaId === caixaAtual.id) {
      return;
    }

    const caixaId = caixaAtual.id;

    set({ loadingMovimentacoes: true });

    try {
      const movimentacoes =
        await caixaService.buscarMovimentacoes(caixaId);

      if (get().caixaAtual?.id !== caixaId) {
        return;
      }

      set({
        movimentacoes: [...movimentacoes].sort(
          (a, b) =>
            new Date(b.dataHora).getTime() -
            new Date(a.dataHora).getTime()
        ),
        movimentacoesCaixaId: caixaId,
      });
    } finally {
      set({ loadingMovimentacoes: false });
    }
  },

  async abrir(request) {
    const { loading } = get();

    if (loading) {
      return;
    }

    set({ loading: true });

    try {
      const caixa = await caixaService.abrir(request);

      set({
        caixaAtual: caixa,
        movimentacoes: [],
        movimentacoesCaixaId: null,
      });
    } finally {
      set({ loading: false });
    }
  },

  async fechar(request) {
    const { caixaAtual, loading } = get();

    validarValorFechamentoCaixa(request.valorFechamentoInformado);

    const caixaAberta = validarCaixaAberta(caixaAtual);

    if (loading) {
      return;
    }

    const caixaId = caixaAberta.id;

    set({ loading: true });

    try {
      await caixaService.fechar(caixaId, request);

      if (get().caixaAtual?.id !== caixaId) {
        return;
      }

      set({
        caixaAtual: null,
        movimentacoes: [],
        movimentacoesCaixaId: null,
      });
    } finally {
      set({ loading: false });
    }
  },

  async movimentar(request) {
    const { caixaAtual, movimentando } = get();

    const caixaAberta = validarCaixaAberta(caixaAtual);
    validarMovimentacaoCaixa(request.valor);

    if (movimentando) {
      return;
    }

    const caixaId = caixaAberta.id;

    set({ movimentando: true });

    try {
      const movimentacao =
        await caixaService.movimentar(caixaId, request);

      if (get().caixaAtual?.id !== caixaId) {
        return;
      }

      set((state) => ({
        movimentacoes: [
          movimentacao,
          ...state.movimentacoes.filter(
            (item) => item.id !== movimentacao.id
          ),
        ],
        movimentacoesCaixaId: caixaId,
      }));
    } finally {
      set({ movimentando: false });
    }
  },

  limpar() {
    set({
      caixaAtual: null,
      movimentacoes: [],
      movimentacoesCaixaId: null,
      loading: false,
      loadingMovimentacoes: false,
      movimentando: false,
    });
  },
}));