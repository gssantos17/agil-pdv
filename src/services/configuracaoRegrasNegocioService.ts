import { api } from "./api";
import type { ApiResponse, ConfiguracaoRegrasNegocio } from "../types";

export const configuracaoRegrasNegocioService = {
  async obter(): Promise<ConfiguracaoRegrasNegocio> {
    const { data } = await api.get<ApiResponse<ConfiguracaoRegrasNegocio>>("/configuracoes/regras-negocio");
    return data.dados;
  },
  async atualizar(configuracao: Omit<ConfiguracaoRegrasNegocio, "atualizadoEm">): Promise<ConfiguracaoRegrasNegocio> {
    const { data } = await api.put<ApiResponse<ConfiguracaoRegrasNegocio>>("/configuracoes/regras-negocio", configuracao);
    return data.dados;
  },
};
