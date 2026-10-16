import { api } from "./api";

import type {
  ApiResponse,
  LoginRequest,
  UsuarioSessao,
} from "../types";

import { validarLoginRequest } from "../domain/auth/validators";

export const authService = {
  async login(request: LoginRequest): Promise<UsuarioSessao> {
    validarLoginRequest(request);

    const { data } = await api.post<ApiResponse<UsuarioSessao>>(
      "/Auth/login",
      request
    );

    return data.dados;
  },

  async obterSessao(): Promise<UsuarioSessao> {
    const { data } = await api.get<ApiResponse<UsuarioSessao>>(
      "/Auth/session"
    );

    return data.dados;
  },

  async refreshToken(): Promise<UsuarioSessao> {
    const { data } = await api.post<ApiResponse<UsuarioSessao>>(
      "/Auth/refresh-token"
    );
    return data.dados;
  },

  async logout(): Promise<void> {
    await api.post("/Auth/logout");
  },
};