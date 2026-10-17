import { api } from "./api";

import type { ApiResponse } from "../types";
import type {
  AtualizarConfiguracaoEmpresa,
  ConfiguracaoEmpresa,
} from "../domain/empresa/types";

const eventoConfiguracaoAtualizada = "configuracao-empresa-atualizada";

function notificarAtualizacao(configuracao: ConfiguracaoEmpresa): ConfiguracaoEmpresa {
  window.dispatchEvent(
    new CustomEvent(eventoConfiguracaoAtualizada, { detail: configuracao })
  );
  return configuracao;
}

export const configuracaoEmpresaService = {
  eventoAtualizada: eventoConfiguracaoAtualizada,

  async obter(): Promise<ConfiguracaoEmpresa> {
    const { data } = await api.get<ApiResponse<ConfiguracaoEmpresa>>(
      "/configuracoes/empresa"
    );
    return data.dados;
  },

  async obterPublica(): Promise<ConfiguracaoEmpresa> {
    const { data } = await api.get<ApiResponse<ConfiguracaoEmpresa>>(
      "/configuracoes/empresa/publica"
    );
    return data.dados;
  },

  async atualizar(
    configuracao: AtualizarConfiguracaoEmpresa
  ): Promise<ConfiguracaoEmpresa> {
    const { data } = await api.put<ApiResponse<ConfiguracaoEmpresa>>(
      "/configuracoes/empresa",
      configuracao
    );
    return notificarAtualizacao(data.dados);
  },

  async atualizarLogo(arquivo: File): Promise<ConfiguracaoEmpresa> {
    const formulario = new FormData();
    formulario.append("arquivo", arquivo);

    const { data } = await api.post<ApiResponse<ConfiguracaoEmpresa>>(
      "/configuracoes/empresa/logo",
      formulario,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return notificarAtualizacao(data.dados);
  },

  async removerLogo(): Promise<ConfiguracaoEmpresa> {
    const { data } = await api.delete<ApiResponse<ConfiguracaoEmpresa>>(
      "/configuracoes/empresa/logo"
    );
    return notificarAtualizacao(data.dados);
  },
};
