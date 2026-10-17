import { api } from "./api";
import type { ApiResponse, RegraPrecoPagamento, RegraPrecoPagamentoRequest } from "../types";

export const regraPrecoPagamentoService = {
  async listar(): Promise<RegraPrecoPagamento[]> {
    const { data } = await api.get<ApiResponse<RegraPrecoPagamento[]>>("/RegrasPrecoPagamento");
    return data.dados;
  },
  async listarAtivas(): Promise<RegraPrecoPagamento[]> {
    const { data } = await api.get<ApiResponse<RegraPrecoPagamento[]>>("/RegrasPrecoPagamento/ativas");
    return data.dados;
  },
  async criar(request: Pick<RegraPrecoPagamentoRequest, "formaPagamento" | "percentualAcrescimo">): Promise<RegraPrecoPagamento> {
    const { data } = await api.post<ApiResponse<RegraPrecoPagamento>>("/RegrasPrecoPagamento", request);
    return data.dados;
  },
  async atualizar(id: number, request: RegraPrecoPagamentoRequest): Promise<void> {
    await api.put(`/RegrasPrecoPagamento/${id}`, request);
  },
};
