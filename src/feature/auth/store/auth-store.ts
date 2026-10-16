import { create } from "zustand";

import { authService } from "../../../services/authService";
import { authStorage } from "../../../services/authStorage";

import { obterUsuarioDoToken } from "../../../utils/jwt";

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

function resolverSessaoAtual(): {
  autenticado: boolean;
  usuario: UsuarioSessao | null;
} {
  const accessToken = authStorage.getAccessToken();
  const usuario = obterUsuarioDoToken(accessToken);

  return {
    autenticado: accessToken !== null && usuario !== null,
    usuario,
  };
}

const estadoInicial = resolverSessaoAtual();

export const useAuthStore = create<AuthState>((set) => ({
  autenticado: estadoInicial.autenticado,
  usuario: estadoInicial.usuario,
  loading: false,
  sessaoInicializada: false,

  async login(request) {
    set({ loading: true });

    try {
      const response = await authService.login(request);
      const usuario = obterUsuarioDoToken(response.accessToken);

      set({
        autenticado: usuario !== null,
        usuario,
      });
    } catch (error) {
      authStorage.limpar();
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
      authStorage.limpar();
      set({
        autenticado: false,
        usuario: null,
        loading: false,
      });
    }
  },

  async refresh() {
    try {
      const response = await authService.refreshToken();
      const usuario = obterUsuarioDoToken(response.accessToken);

      set({
        autenticado: usuario !== null,
        usuario,
      });
    } catch (error) {
      authStorage.limpar();

      set({
        autenticado: false,
        usuario: null,
      });

      throw error;
    }
  },

  carregarSessao() {
    return (async () => {
      const sessao = resolverSessaoAtual();

      if (sessao.autenticado) {
        set({
          autenticado: true,
          usuario: sessao.usuario,
          sessaoInicializada: true,
        });
        return;
      }

      if (!authStorage.getRefreshToken()) {
        set({
          autenticado: false,
          usuario: null,
          sessaoInicializada: true,
        });
        return;
      }

      try {
        const response = await authService.refreshToken();
        const usuario = obterUsuarioDoToken(response.accessToken);

        if (!usuario) {
          throw new Error("O token renovado não contém uma sessão válida.");
        }

        set({
          autenticado: true,
          usuario,
          sessaoInicializada: true,
        });
      } catch {
        authStorage.limpar();
        set({
          autenticado: false,
          usuario: null,
          sessaoInicializada: true,
        });
      }
    })();
  },
}));