import axios from "axios";

interface ApiErrorResponse {
  mensagem?: unknown;
  erros?: unknown;
}

export function obterMensagemErroApi(
  error: unknown,
  mensagemPadrao: string,
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const resposta = error.response?.data;

    if (typeof resposta?.mensagem === "string" && resposta.mensagem.trim()) {
      return resposta.mensagem;
    }

    if (Array.isArray(resposta?.erros)) {
      const mensagens = resposta.erros.filter(
        (item): item is string => typeof item === "string" && Boolean(item.trim()),
      );
      if (mensagens.length) return mensagens.join(" ");
    }

    return error.response ? mensagemPadrao : error.message || mensagemPadrao;
  }

  return error instanceof Error && error.message
    ? error.message
    : mensagemPadrao;
}
