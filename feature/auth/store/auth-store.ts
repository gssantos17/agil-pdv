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

  login: (request: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  carregarSessao: () => void;
}

const accessTokenInicial = authStorage.getAccessToken();
const usuarioInicial = obterUsuarioDoToken(accessTokenInicial);

export const useAuthStore = create<AuthState>((set) => ({
  autenticado: accessTokenInicial !== null,
  usuario: usuarioInicial,
  loading: false,

  async login(request) {
    set({ loading: true });

    try {
      const response = await authService.login(request);

      set({
        autenticado: true,
        usuario: obterUsuarioDoToken(response.accessToken),
      });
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
      const response = await authService.refreshToken();

      set({
        autenticado: true,
        usuario: obterUsuarioDoToken(response.accessToken),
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
    const accessToken = authStorage.getAccessToken();

    set({
      autenticado: accessToken !== null,
      usuario: obterUsuarioDoToken(accessToken),
    });
  },
}));