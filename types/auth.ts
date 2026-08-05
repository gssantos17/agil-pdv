import type { PerfilUsuario } from "./enums";

export interface LoginRequest {
  login: string;
  senha: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiracao: string;
}

export interface UsuarioSessao {
  id: number;
  nome: string;
  login: string;
  perfil: PerfilUsuario;
}