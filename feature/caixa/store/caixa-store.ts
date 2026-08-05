import axios from "axios";
import { create } from "zustand";

import { caixaService } from "../../../services/caixaService";

import type {
  AbrirCaixaRequest,
  Caixa,
  FecharCaixaRequest,
  MovimentarCaixaRequest,
} from "../../../types";

interface CaixaState {
  caixaAtual: Caixa | null;
  loading: boolean;

  buscarCaixaAberto: () => Promise<void>;
  abrir: (request: AbrirCaixaRequest) => Promise<void>;
  fechar: (request: FecharCaixaRequest) => Promise<void>;
  movimentar: (request: MovimentarCaixaRequest) => Promise<void>;

  limpar: () => void;
}

export const useCaixaStore = create<CaixaState>((set, get) => ({
  caixaAtual: null,
  loading: false,

  async buscarCaixaAberto() {
    set({ loading: true });

    try {
      const caixa = await caixaService.buscarAberto();

      set({
        caixaAtual: caixa,
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        set({
          caixaAtual: null,
        });

        return;
      }

      throw error;
    } finally {
      set({ loading: false });
    }
  },

  async abrir(request) {
    set({ loading: true });

    try {
      const caixa = await caixaService.abrir(request);

      set({
        caixaAtual: caixa,
      });
    } finally {
      set({ loading: false });
    }
  },

  async fechar(request) {
    const caixaAtual = get().caixaAtual;

    if (!caixaAtual) {
      throw new Error("Não existe um caixa aberto.");
    }

    set({ loading: true });

    try {
      await caixaService.fechar(caixaAtual.id, request);

      set({
        caixaAtual: null,
      });
    } finally {
      set({ loading: false });
    }
  },

  async movimentar(request) {
    const caixaAtual = get().caixaAtual;

    if (!caixaAtual) {
      throw new Error("Não existe um caixa aberto.");
    }

    set({ loading: true });

    try {
      await caixaService.movimentar(caixaAtual.id, request);
    } finally {
      set({ loading: false });
    }
  },

  limpar() {
    set({
      caixaAtual: null,
      loading: false,
    });
  },
}));