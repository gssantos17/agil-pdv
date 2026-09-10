import { validarMovimentacaoSaldoCliente } from "../domain/cliente/validators";
import { api } from "./api";

import type {
  ApiResponse,
  ApiResponsePaginada,
  AtualizarClienteRequest,
  AtualizarLimiteCreditoRequest,
  Cliente,
  CriarClienteRequest,
  CriarClienteSimplificadoRequest,
  ListarClientesParams,
  ClientesPaginados,
  MovimentacaoSaldoCliente,
  MovimentarSaldoClienteRequest,
} from "../types";

export const clienteService = {
  async listar(
    params: ListarClientesParams = {}
  ): Promise<ClientesPaginados> {
    const { data } = await api.get<ApiResponsePaginada<Cliente>>(
      "/Clientes",
      {
        params: {
          Nome: params.nome,
          Pagina: params.pagina,
          Limite: params.limite,
          OrdenarPor: params.ordenarPor,
          Ascendente: params.ascendente,
        },
      }
    );

    return {
      dados: data.dados,
      paginaAtual: data.paginaAtual,
      totalPaginas: data.totalPaginas,
      tamanhoPagina: data.tamanhoPagina,
      totalRegistros: data.totalRegistros,
      temPaginaAnterior: data.temPaginaAnterior,
      temProximaPagina: data.temProximaPagina,
    };
  },

  async cadastrar(request: CriarClienteRequest): Promise<Cliente> {
    const { data } = await api.post<ApiResponse<Cliente>>(
      "/Clientes",
      request
    );

    return data.dados;
  },

  async cadastrarSimplificado(
    request: CriarClienteSimplificadoRequest
  ): Promise<Cliente> {
    const { data } = await api.post<ApiResponse<Cliente>>(
      "/Clientes/simplificado",
      request
    );

    return data.dados;
  },

  async buscarPorId(id: number): Promise<Cliente> {
    const { data } = await api.get<ApiResponse<Cliente>>(
      `/Clientes/${id}`
    );

    return data.dados;
  },

  async atualizar(
    id: number,
    request: AtualizarClienteRequest
  ): Promise<void> {
    await api.put(`/Clientes/${id}`, request);
  },

  async buscarPorCpfCnpj(cpfCnpj: string): Promise<Cliente> {
    const documento = encodeURIComponent(cpfCnpj);

    const { data } = await api.get<ApiResponse<Cliente>>(
      `/Clientes/cpf-cnpj/${documento}`
    );

    return data.dados;
  },

  async buscar(termo: string): Promise<Cliente[]> {
    const termoNormalizado = termo.trim();
    const params = termoNormalizado
      ? { termo: termoNormalizado }
      : undefined;

    const { data } = await api.get<ApiResponse<Cliente[]>>(
      "/Clientes/buscar",
      params ? { params } : undefined
    );

    return data.dados;
  },

  async movimentarSaldo(
    id: number,
    request: MovimentarSaldoClienteRequest
  ): Promise<void> {
    validarMovimentacaoSaldoCliente(request);

    await api.post(
      `/Clientes/${id}/saldo-devedor/movimentar`,
      request
    );
  },

  async historicoSaldo(
    id: number,
    pagina = 1,
    limite = 10,
    options?: {
      usuarioId?: number | null;
      tipo?: number | null;
      dataInicio?: string | Date | null;
      dataFim?: string | Date | null;
    }
  ): Promise<ApiResponsePaginada<MovimentacaoSaldoCliente>> {
    const params: Record<string, string | number> = {
      Pagina: pagina,
      Limite: limite,
    };

    if (options) {
      if (options.usuarioId != null) {
        params.UsuarioId = options.usuarioId;
      }

      if (options.tipo != null) {
        params.Tipo = options.tipo;
      }

      if (options.dataInicio) {
        params.DataInicio =
          typeof options.dataInicio === "string"
            ? options.dataInicio
            : new Date(options.dataInicio).toISOString();
      }

      if (options.dataFim) {
        params.DataFim =
          typeof options.dataFim === "string"
            ? options.dataFim
            : new Date(options.dataFim).toISOString();
      }
    }

    const { data } = await api.get<ApiResponsePaginada<MovimentacaoSaldoCliente>>(
      `/Clientes/${id}/saldo-devedor/historico`,
      { params }
    );

    return data;
  },

  async atualizarLimiteCredito(
    id: number,
    request: AtualizarLimiteCreditoRequest
  ): Promise<void> {
    await api.patch(
      `/Clientes/${id}/limite-credito`,
      request
    );
  },
};