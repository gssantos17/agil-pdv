import { api } from "./api";
import { authStorage } from "./authStorage";

import type {
  ApiResponse,
  LoginRequest,
  RefreshTokenRequest,
  TokenResponse,
} from "../types";

import { validarLoginRequest, validarRefreshTokenRequest } from "../domain/auth/validators";

export const authService = {
  async login(request: LoginRequest): Promise<TokenResponse> {
    validarLoginRequest(request);

    const { data } = await api.post<ApiResponse<TokenResponse>>(
      "/Auth/login",
      request
    );

    authStorage.salvarTokens(
      data.dados.accessToken,
      data.dados.refreshToken
    );

    return data.dados;
  },

  async refreshToken(): Promise<TokenResponse> {
    const refreshToken = authStorage.getRefreshToken();

    if (!refreshToken) {
      throw new Error("Refresh Token não encontrado.");
    }

    const request: RefreshTokenRequest = {
      refreshToken,
    };

    validarRefreshTokenRequest(request);

    const { data } = await api.post<ApiResponse<TokenResponse>>(
      "/Auth/refresh-token",
      request
    );

    authStorage.salvarTokens(
      data.dados.accessToken,
      data.dados.refreshToken
    );

    return data.dados;
  },

  async logout(): Promise<void> {
    const refreshToken = authStorage.getRefreshToken();

    try {
      if (refreshToken) {
        await api.post("/Auth/logout", {
          refreshToken,
        });
      }
    } finally {
      authStorage.limpar();
    }
  },
};