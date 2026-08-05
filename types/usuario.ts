import type { PerfilUsuario } from "./enums";

export interface Usuario {
  id: number;
  nome: string;
  login: string;
  perfil: PerfilUsuario;
  ativo: boolean;
  criadoEm: string;
}

export interface CriarUsuarioRequest {
  nome: string;
  login: string;
  senha: string;
  perfil: PerfilUsuario;
}

export interface AtualizarUsuarioRequest {
  nome: string;
  login: string;
  perfil: PerfilUsuario;
}

export interface AlterarSenhaUsuarioRequest {
  senhaAtual: string;
  novaSenha: string;
}

export interface AlterarStatusUsuarioRequest {
  ativo: boolean;
}