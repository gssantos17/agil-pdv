import type { PerfilUsuario, UsuarioSessao } from "../types";

const CLAIM_ID =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

const CLAIM_LOGIN =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";

const CLAIM_PERFIL =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

interface JwtPayload {
  [CLAIM_ID]?: string;
  [CLAIM_LOGIN]?: string;
  [CLAIM_PERFIL]?: string;
  Nome?: string;
  exp?: number;
}

function decodificarBase64Url(valor: string): string {
  const base64 = valor
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(valor.length / 4) * 4, "=");

  return decodeURIComponent(
    atob(base64)
      .split("")
      .map(
        (caractere) =>
          `%${caractere
            .charCodeAt(0)
            .toString(16)
            .padStart(2, "0")}`
      )
      .join("")
  );
}

function converterPerfil(perfil?: string): PerfilUsuario {
  if (perfil === "Administrador") {
    return 1;
  }

  return 2;
}

export function obterUsuarioDoToken(
  token: string | null
): UsuarioSessao | null {
  if (!token) {
    return null;
  }

  try {
    const partes = token.split(".");

    if (partes.length !== 3) {
      return null;
    }

    const payload = JSON.parse(
      decodificarBase64Url(partes[1])
    ) as JwtPayload;

    if (typeof payload.exp === "number" && payload.exp <= Date.now() / 1000) {
      return null;
    }

    const id = Number(payload[CLAIM_ID]);

    if (!Number.isFinite(id)) {
      return null;
    }

    return {
      id,
      nome: payload.Nome ?? payload[CLAIM_LOGIN] ?? "Operador",
      login: payload[CLAIM_LOGIN] ?? "",
      perfil: converterPerfil(payload[CLAIM_PERFIL]),
    };
  } catch {
    return null;
  }
}