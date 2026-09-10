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
};