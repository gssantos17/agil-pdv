import { api } from "./api";
import { obterMensagemErroApi } from "../utils/api-error";

import type {
  ApiResponse,
  CriarVendaRequest,
  Venda,
} from "../types";

export const vendaService = {
  async finalizar(request: CriarVendaRequest): Promise<Venda> {
    try {
      const { data } = await api.post<ApiResponse<Venda>>(
        "/Vendas",
        request
      );

      return data.dados;
    } catch (error) {
      throw new Error(
        obterMensagemErroApi(error, "Não foi possível finalizar a venda."),
        { cause: error },
      );
    }
  },

  async buscarPorId(id: number): Promise<Venda> {
    const { data } = await api.get<ApiResponse<Venda>>(
      `/Vendas/${id}`
    );

    return data.dados;
  },

  async buscarPorCaixa(caixaId: number): Promise<Venda[]> {
    const { data } = await api.get<ApiResponse<Venda[]>>(
      `/Vendas/caixa/${caixaId}`
    );

    return data.dados;
  },

  async cancelar(id: number): Promise<string> {
    const { data } = await api.post<ApiResponse<string>>(
      `/Vendas/${id}/cancelar`
    );

    return data.dados;
  },

  async imprimir(
    id: number,
    impressora?: string
  ): Promise<string> {
    const { data } = await api.post<ApiResponse<string>>(
      `/Vendas/${id}/imprimir`,
      null,
      {
        params: {
          impressora,
        },
      }
    );

    return data.dados;
  },

  async baixarComprovante(id: number): Promise<Blob> {
    const { data } = await api.get<Blob>(
      `/Vendas/${id}/imprimir/download`,
      {
        responseType: "blob",
      }
    );

    return data;
  },
};
