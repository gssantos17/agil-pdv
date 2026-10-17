import { api } from "./api";

import type {
  ApiResponse,
  ApiResponsePaginada,
  MovimentoFluxoRelatorio,
  RelatorioContasFinanceiras,
  RelatorioFluxoFinanceiro,
  RelatorioVendas,
  VendaAnaliticaRelatorio,
} from "../types";

export const relatorioService = {
  async obterVendas(
    dataInicio: string,
    dataFim: string
  ): Promise<RelatorioVendas> {
    const { data } = await api.get<ApiResponse<RelatorioVendas>>(
      "/Relatorios/vendas",
      {
        params: { dataInicio, dataFim },
      }
    );

    return data.dados;
  },

  async exportarVendasExcel(
    dataInicio: string,
    dataFim: string
  ): Promise<void> {
    await baixarExcel(
      "/Relatorios/vendas/excel",
      `relatorio-vendas-${dataInicio}-${dataFim}.xlsx`,
      { dataInicio, dataFim }
    );
  },

  async obterVendasAnaliticas(
    dataInicio: string,
    dataFim: string,
    pagina: number,
    limite = 10
  ) {
    const { data } = await api.get<ApiResponsePaginada<VendaAnaliticaRelatorio>>(
      "/Relatorios/vendas/analitico",
      {
        params: { dataInicio, dataFim, pagina, limite },
      }
    );

    return data;
  },

  async obterFluxoFinanceiro(
    dataInicio: string,
    dataFim: string
  ): Promise<RelatorioFluxoFinanceiro> {
    const { data } = await api.get<ApiResponse<RelatorioFluxoFinanceiro>>(
      "/Relatorios/fluxo-financeiro",
      { params: { dataInicio, dataFim } }
    );
    return data.dados;
  },

  async obterMovimentosFluxo(
    dataInicio: string,
    dataFim: string,
    pagina: number,
    limite = 10
  ) {
    const { data } = await api.get<ApiResponsePaginada<MovimentoFluxoRelatorio>>(
      "/Relatorios/fluxo-financeiro/movimentacoes",
      { params: { dataInicio, dataFim, pagina, limite } }
    );
    return data;
  },

  async exportarFluxoFinanceiroExcel(
    dataInicio: string,
    dataFim: string
  ): Promise<void> {
    await baixarExcel(
      "/Relatorios/fluxo-financeiro/excel",
      `relatorio-fluxo-financeiro-${dataInicio}-${dataFim}.xlsx`,
      { dataInicio, dataFim }
    );
  },

  async obterContasFinanceiras(
    dataInicio: string,
    dataFim: string,
    pagina: number,
    limite = 10
  ): Promise<RelatorioContasFinanceiras> {
    const { data } = await api.get<ApiResponse<RelatorioContasFinanceiras>>(
      "/Relatorios/contas-financeiras",
      { params: { dataInicio, dataFim, pagina, limite } }
    );
    return data.dados;
  },

  async exportarContasFinanceirasExcel(
    dataInicio: string,
    dataFim: string
  ): Promise<void> {
    await baixarExcel(
      "/Relatorios/contas-financeiras/excel",
      `relatorio-contas-financeiras-${dataInicio}-${dataFim}.xlsx`,
      { dataInicio, dataFim }
    );
  },
};

async function baixarExcel(
  caminho: string,
  nomeArquivo: string,
  params: { dataInicio: string; dataFim: string }
): Promise<void> {
  const { data } = await api.get<Blob>(caminho, {
    params,
    responseType: "blob",
  });

  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
