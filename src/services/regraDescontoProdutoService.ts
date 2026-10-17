import { api } from "./api";
import type { ApiResponse, RegraDescontoProduto, SalvarRegraDescontoProduto } from "../types";

export const regraDescontoProdutoService = {
  async listar(): Promise<RegraDescontoProduto[]> {
    const { data } = await api.get<ApiResponse<RegraDescontoProduto[]>>("/regras-desconto-produto");
    return data.dados;
  },
  async criar(regra: SalvarRegraDescontoProduto): Promise<RegraDescontoProduto> {
    const { data } = await api.post<ApiResponse<RegraDescontoProduto>>("/regras-desconto-produto", regra);
    return data.dados;
  },
  async atualizar(id: number, regra: SalvarRegraDescontoProduto): Promise<void> {
    await api.put(`/regras-desconto-produto/${id}`, regra);
  },
};
