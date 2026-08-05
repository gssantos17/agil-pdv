import { api } from "./api";

import type {
  ApiResponse,
  AtualizarFornecedorRequest,
  CriarFornecedorRequest,
  Fornecedor,
} from "../types";

export const fornecedorService = {
  async listar(): Promise<Fornecedor[]> {
    const { data } = await api.get<ApiResponse<Fornecedor[]>>(
      "/Fornecedores"
    );

    return data.dados;
  },

  async cadastrar(
    request: CriarFornecedorRequest
  ): Promise<Fornecedor> {
    const { data } = await api.post<ApiResponse<Fornecedor>>(
      "/Fornecedores",
      request
    );

    return data.dados;
  },

  async buscarPorId(id: number): Promise<Fornecedor> {
    const { data } = await api.get<ApiResponse<Fornecedor>>(
      `/Fornecedores/${id}`
    );

    return data.dados;
  },

  async atualizar(
    id: number,
    request: AtualizarFornecedorRequest
  ): Promise<void> {
    await api.put(`/Fornecedores/${id}`, request);
  },

  async buscarPorCnpj(cnpj: string): Promise<Fornecedor> {
    const documento = encodeURIComponent(cnpj);

    const { data } = await api.get<ApiResponse<Fornecedor>>(
      `/Fornecedores/cnpj/${documento}`
    );

    return data.dados;
  },
};