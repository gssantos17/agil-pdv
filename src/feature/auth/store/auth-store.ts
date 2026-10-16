import { create } from "zustand";

import { authService } from "../../../services/authService";
import axios from "axios";

import type {
  LoginRequest,
  UsuarioSessao,
} from "../../../types";

interface AuthState {
  autenticado: boolean;
  usuario: UsuarioSessao | null;
  loading: boolean;
  sessaoInicializada: boolean;

  login: (request: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  carregarSessao: () => Promise<void>;
}

let inicializacaoSessao: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  autenticado: false,
  usuario: null,
  loading: false,
  sessaoInicializada: false,

  async login(request) {
    set({ loading: true });

    try {
      const usuario = await authService.login(request);

      set({
        autenticado: true,
        usuario,
      });
    } catch (error) {
      set({
        autenticado: false,
        usuario: null,
      });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  async logout() {
    try {
      await authService.logout();
    } finally {
      set({
        autenticado: false,
        usuario: null,
        loading: false,
      });
    }
  },

  async refresh() {
    try {
      const usuario = await authService.refreshToken();

      set({
        autenticado: true,
        usuario,
      });
    } catch (error) {
      set({
        autenticado: false,
        usuario: null,
      });

      throw error;
    }
  },

  carregarSessao() {
    if (inicializacaoSessao) {
      return inicializacaoSessao;
    }

    inicializacaoSessao = (async () => {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      try {
        const usuario = await authService.obterSessao();
        set({ autenticado: true, usuario });
      } catch (error) {
        set({ autenticado: false, usuario: null });

        if (
          !axios.isAxiosError(error) ||
          ![400, 401].includes(error.response?.status ?? 0)
        ) {
          throw error;
        }
      } finally {
        set({ sessaoInicializada: true });
      }
    })().finally(() => {
      inicializacaoSessao = null;
    });

    return inicializacaoSessao;
  },
}));