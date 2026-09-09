import type { LoginRequest, RefreshTokenRequest } from "./types";

export function validarLoginRequest(
  request: LoginRequest
): void {
  if (!request.login?.trim()) {
    throw new Error("Login é obrigatório.");
  }

  if (!request.senha?.trim()) {
    throw new Error("Senha é obrigatória.");
  }
}

export function validarRefreshTokenRequest(
  request: RefreshTokenRequest
): void {
  if (!request.refreshToken?.trim()) {
    throw new Error("Refresh token é obrigatório.");
  }
}
