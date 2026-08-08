import { api } from "./api";

import type {
  AbrirCaixaRequest,
  ApiResponse,
  Caixa,
  FecharCaixaRequest,
  MovimentacaoCaixa,
  MovimentarCaixaRequest,
  ResumoFechamentoCaixa,
} from "../types";

export const caixaService = {
  async abrir(
    request: AbrirCaixaRequest
  ): Promise<Caixa> {
    const { data } =
      await api.post<
        ApiResponse<Caixa>
      >(
        "/Caixas/abrir",
        request
      );

    return data.dados;
  },

  async buscarPorId(
    id: number
  ): Promise<Caixa> {
    const { data } =
      await api.get<
        ApiResponse<Caixa>
      >(
        `/Caixas/${id}`
      );

    return data.dados;
  },

  async buscarAberto(): Promise<Caixa | null> {
    const { data } =
      await api.get<
        ApiResponse<Caixa | null>
      >(
        "/Caixas/aberto"
      );

    return data.dados;
  },

  async buscarResumoFechamento(): Promise<ResumoFechamentoCaixa> {
    const { data } =
      await api.get<
        ApiResponse<ResumoFechamentoCaixa>
      >(
        "/Caixas/fechamento"
      );

    return data.dados;
  },

  async fechar(
    id: number,
    request: FecharCaixaRequest
  ): Promise<Caixa> {
    const { data } =
      await api.post<
        ApiResponse<Caixa>
      >(
        `/Caixas/${id}/fechar`,
        request
      );

    return data.dados;
  },

  async movimentar(
    id: number,
    request: MovimentarCaixaRequest
  ): Promise<MovimentacaoCaixa> {
    const { data } =
      await api.post<
        ApiResponse<MovimentacaoCaixa>
      >(
        `/Caixas/${id}/movimentacoes`,
        request
      );

    return data.dados;
  },

  async buscarMovimentacoes(
    id: number
  ): Promise<MovimentacaoCaixa[]> {
    const { data } =
      await api.get<
        ApiResponse<MovimentacaoCaixa[]>
      >(
        `/Caixas/${id}/movimentacoes`
      );

    return data.dados;
  },
};