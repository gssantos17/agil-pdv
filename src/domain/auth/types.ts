import type { PerfilUsuario } from "../../types/enums";

export interface LoginRequest {
  login: string;
  senha: string;
}

export interface UsuarioSessao {
  id: number;
  nome: string;
  login: string;
  perfil: PerfilUsuario;
}
