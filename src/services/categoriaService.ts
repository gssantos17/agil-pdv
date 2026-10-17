import { api } from "./api";

import type {
  ApiResponse,
  Categoria,
} from "../types";

export const categoriaService = {
  async listar(): Promise<Categoria[]> {
    const { data } = await api.get<ApiResponse<Categoria[]>>(
      "/Categorias"
    );

    return data.dados;
  },

  async cadastrar(descricao: string): Promise<Categoria> {
    const { data } = await api.post<ApiResponse<Categoria>>("/Categorias", { descricao });
    return data.dados;
  },

  async atualizar(id: number, descricao: string): Promise<void> {
    await api.put(`/Categorias/${id}`, { descricao });
  },

  async excluir(id: number): Promise<void> {
    await api.delete(`/Categorias/${id}`);
  },
};
