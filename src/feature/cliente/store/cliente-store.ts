import axios from "axios";
import { create } from "zustand";

import {
  validarMovimentacaoEmAndamento,
  validarMovimentacaoSaldoCliente,
} from "../../../domain/cliente/validators";
import { clienteService } from "../../../services/clienteService";

import type {
  Cliente,
  MovimentacaoSaldoCliente,
  MovimentarSaldoClienteRequest,
} from "../../../types";

interface ClienteState {
  clienteAtual: Cliente | null;

  movimentacoes: MovimentacaoSaldoCliente[];
  movimentacoesClienteId: number | null;
  paginaAtual: number;
  totalRegistros: number;
  tamanhoPagina: number;
  totalPaginas: number;

  loading: boolean;
  loadingMovimentacoes: boolean;
  movimentando: boolean;

  buscarPorId: (id: number) => Promise<void>;
  buscarMovimentacoes: (id: number, pagina?: number, limite?: number, options?: { usuarioId?: number | null; tipo?: number | null; dataInicio?: string | Date | null; dataFim?: string | Date | null }) => Promise<void>;
  movimentar: (id: number, request: MovimentarSaldoClienteRequest) => Promise<Cliente>;
  limpar: () => void;
}

export const useClienteStore = create<ClienteState>((set, get) => ({
  clienteAtual: null,

  movimentacoes: [],
  movimentacoesClienteId: null,
  paginaAtual: 1,
  totalRegistros: 0,
  tamanhoPagina: 10,
  totalPaginas: 0,

  loading: false,
  loadingMovimentacoes: false,
  movimentando: false,

  async buscarPorId(id: number) {
    const { loading } = get();

    if (loading) return;

    set({ loading: true });

    try {
      const cliente = await clienteService.buscarPorId(id);

      set({ clienteAtual: cliente });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        set({ clienteAtual: null });
        return;
      }

      throw error;
    } finally {
      set({ loading: false });
    }
  },

  async buscarMovimentacoes(
    id: number,
    pagina = 1,
    limite = 10,
    options?: {
      usuarioId?: number | null;
      tipo?: number | null;
      dataInicio?: string | Date | null;
      dataFim?: string | Date | null;
    }
  ) {
    const { loadingMovimentacoes, movimentacoesClienteId } = get();

    if (loadingMovimentacoes) return;

    if (movimentacoesClienteId === id && get().movimentacoes.length > 0) {
      return;
    }

    set({ loadingMovimentacoes: true });

    try {
      const response = await clienteService.historicoSaldo(id, pagina, limite, options);

      const dados = response.dados ?? [];

      set({
        movimentacoes: [...dados].sort(
          (a, b) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime()
        ),
        movimentacoesClienteId: id,
        paginaAtual: response.paginaAtual ?? pagina,
        totalRegistros: response.totalRegistros ?? dados.length,
        tamanhoPagina: response.tamanhoPagina ?? limite,
        totalPaginas: response.totalPaginas ?? 0,
      });
    } finally {
      set({ loadingMovimentacoes: false });
    }
  },

  async movimentar(id: number, request: MovimentarSaldoClienteRequest) {
    const { movimentando } = get();

    validarMovimentacaoEmAndamento(movimentando);
    validarMovimentacaoSaldoCliente(request);

    set({ movimentando: true });

    try {
      await clienteService.movimentarSaldo(id, request);

      const clienteAtualizado = await clienteService.buscarPorId(id);

      set((state) => ({
        clienteAtual: clienteAtualizado,
        movimentacoes: [
          // Não possuímos o objeto de movimentação retornado, então recarregamos o histórico
          ...state.movimentacoes,
        ],
      }));

      // Recarregar movimentações recentes
      try {
        await get().buscarMovimentacoes(id, 1, 10);
      } catch {
        // ignorar
      }

      return clienteAtualizado;
    } finally {
      set({ movimentando: false });
    }
  },

  limpar() {
    set({
      clienteAtual: null,
      movimentacoes: [],
      movimentacoesClienteId: null,
      loading: false,
      loadingMovimentacoes: false,
      movimentando: false,
    });
  },
}));
