import type { LoginRequest } from "./types";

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
