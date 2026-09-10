import { api } from "./api";

import type {
  ApiResponse,
  ApiResponsePaginada,
  BaixarContaPagarRequest,
  ContaPagar,
  ContaReceber,
  CriarContaPagarRequest,
  CriarContaReceberRequest,
  ListarContasPagarParams,
  ListarContasReceberParams,
  MovimentacaoFinanceira,
  RegistrarPagamentoContaReceberRequest,
} from "../types";

export const financeiroService = {
  async listarContasReceber(
    params: ListarContasReceberParams = {}
  ): Promise<ApiResponsePaginada<ContaReceber>> {
    const { data } = await api.get<ApiResponsePaginada<ContaReceber>>(
      "/Financeiro/contas-a-receber",
      {
        params: {
          ClienteId: params.clienteId,
          Status: params.status,
          DataInicio: params.dataInicio,
          DataFim: params.dataFim,
          Busca: params.busca,
          Pagina: params.pagina ?? 1,
          Limite: params.limite ?? 20,
        },
      }
    );

    return data;
  },

  async listarContasPagar(
    params: ListarContasPagarParams = {}
  ): Promise<ApiResponsePaginada<ContaPagar>> {
    const { data } = await api.get<ApiResponsePaginada<ContaPagar>>(
      "/Financeiro/contas-a-pagar",
      {
        params: {
          FornecedorId: params.fornecedorId,
          Status: params.status,
          DataInicio: params.dataInicio,
          DataFim: params.dataFim,
          Busca: params.busca,
          Pagina: params.pagina ?? 1,
          Limite: params.limite ?? 20,
        },
      }
    );

    return data;
  },
  async criarContaReceber(
    request: CriarContaReceberRequest
  ): Promise<ContaReceber> {
    const { data } = await api.post<ApiResponse<ContaReceber>>(
      "/Financeiro/contas-a-receber",
      request
    );

    return data.dados;
  },

  async buscarContaReceberPorId(id: number): Promise<ContaReceber> {
    const { data } = await api.get<ApiResponse<ContaReceber>>(
      `/Financeiro/contas-a-receber/${id}`
    );

    return data.dados;
  },

  async listarContasReceberPorCliente(
    clienteId: number
  ): Promise<ContaReceber[]> {
    const { data } = await api.get<ApiResponse<ContaReceber[]>>(
      `/Financeiro/contas-a-receber/cliente/${clienteId}`
    );

    return data.dados;
  },

  async registrarPagamentoContaReceber(
    id: number,
    request: RegistrarPagamentoContaReceberRequest
  ): Promise<ContaReceber> {
    const { data } = await api.post<ApiResponse<ContaReceber>>(
      `/Financeiro/contas-a-receber/${id}/pagamento`,
      request
    );

    return data.dados;
  },

  async listarHistoricoContaReceber(
    id: number
  ): Promise<MovimentacaoFinanceira[]> {
    const { data } = await api.get<ApiResponse<MovimentacaoFinanceira[]>>(
      `/Financeiro/contas-a-receber/${id}/historico`
    );

    return data.dados;
  },

  async criarContaPagar(
    request: CriarContaPagarRequest
  ): Promise<ContaPagar> {
    const { data } = await api.post<ApiResponse<ContaPagar>>(
      "/Financeiro/contas-a-pagar",
      request
    );

    return data.dados;
  },

  async buscarContaPagarPorId(id: number): Promise<ContaPagar> {
    const { data } = await api.get<ApiResponse<ContaPagar>>(
      `/Financeiro/contas-a-pagar/${id}`
    );

    return data.dados;
  },

  async listarContasPagarPendentes(): Promise<ContaPagar[]> {
    const { data } = await api.get<ApiResponse<ContaPagar[]>>(
      "/Financeiro/contas-a-pagar/pendentes"
    );

    return data.dados;
  },

  async listarContasPagarPorFornecedor(
    fornecedorId: number
  ): Promise<ContaPagar[]> {
    const contas = await this.listarContasPagarPendentes();
    return contas.filter((conta) => conta.fornecedorId === fornecedorId);
  },

  async baixarContaPagar(
    id: number,
    request: BaixarContaPagarRequest
  ): Promise<ContaPagar> {
    const { data } = await api.post<ApiResponse<ContaPagar>>(
      `/Financeiro/contas-a-pagar/${id}/baixar`,
      request
    );

    return data.dados;
  },

  async listarHistoricoContaPagar(
    id: number
  ): Promise<MovimentacaoFinanceira[]> {
    const { data } = await api.get<ApiResponse<MovimentacaoFinanceira[]>>(
      `/Financeiro/contas-a-pagar/${id}/historico`
    );

    return data.dados;
  },
};
