import { api } from "./api";

import type {
  AlterarSenhaUsuarioRequest,
  AlterarStatusUsuarioRequest,
  ApiResponse,
  AtualizarUsuarioRequest,
  CriarUsuarioRequest,
  Usuario,
} from "../types";

export const usuarioService = {
  async listar(): Promise<Usuario[]> {
    const { data } = await api.get<ApiResponse<Usuario[]>>(
      "/Usuarios"
    );

    return data.dados;
  },

  async cadastrar(
    request: CriarUsuarioRequest
  ): Promise<Usuario> {
    const { data } = await api.post<ApiResponse<Usuario>>(
      "/Usuarios",
      request
    );

    return data.dados;
  },

  async buscarPorId(id: number): Promise<Usuario> {
    const { data } = await api.get<ApiResponse<Usuario>>(
      `/Usuarios/${id}`
    );

    return data.dados;
  },

  async atualizar(
    id: number,
    request: AtualizarUsuarioRequest
  ): Promise<void> {
    await api.put(`/Usuarios/${id}`, request);
  },

  async alterarSenha(
    id: number,
    request: AlterarSenhaUsuarioRequest
  ): Promise<void> {
    await api.patch(
      `/Usuarios/${id}/senha`,
      request
    );
  },

  async alterarStatus(
    id: number,
    request: AlterarStatusUsuarioRequest
  ): Promise<void> {
    await api.patch(
      `/Usuarios/${id}/status`,
      request
    );
  },
};