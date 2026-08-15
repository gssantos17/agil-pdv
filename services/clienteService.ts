import { api } from "./api";

import type {
  ApiResponse,
  AtualizarClienteRequest,
  AtualizarLimiteCreditoRequest,
  Cliente,
  CriarClienteRequest,
  CriarClienteSimplificadoRequest,
  MovimentarSaldoClienteRequest,
} from "../types";

export const clienteService = {
  async listar(): Promise<Cliente[]> {
    return [];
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
    await api.post(
      `/Clientes/${id}/saldo-devedor/movimentar`,
      request
    );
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