import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import type { ApiResponse } from "../types";

interface CsrfTokenResponse {
  requestToken: string;
}

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  config: InternalAxiosRequestConfig & { _retry?: boolean };
}

const apiBaseUrl = import.meta.env.VITE_API_URL || "/api/v1";
const csrfApi = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

let csrfToken: string | null = null;
let csrfTokenRequest: Promise<string> | null = null;
let isRefreshing = false;
let failedQueue: PendingRequest[] = [];

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

async function obterCsrfToken(): Promise<string> {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfTokenRequest) {
    csrfTokenRequest = csrfApi
      .get<ApiResponse<CsrfTokenResponse>>("/Auth/csrf-token")
      .then(({ data }) => {
        csrfToken = data.dados.requestToken;
        return csrfToken;
      })
      .finally(() => {
        csrfTokenRequest = null;
      });
  }

  return csrfTokenRequest;
}

function processarFila(error?: unknown): void {
  failedQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error);
      return;
    }

    resolve(api(config));
  });

  failedQueue = [];
}

async function renovarSessao(): Promise<void> {
  await api.post("/Auth/refresh-token");
}

api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();
  if (method && !["get", "head", "options"].includes(method)) {
    config.headers.set("X-CSRF-TOKEN", await obterCsrfToken());
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    const url = originalRequest?.url ?? "";
    const isAuthEndpoint =
      url.includes("/Auth/login") ||
      url.includes("/Auth/refresh-token") ||
      url.includes("/Auth/logout");

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve,
          reject,
          config: originalRequest,
        });
      });
    }

    isRefreshing = true;

    try {
      await renovarSessao();
      processarFila();
      return api(originalRequest);
    } catch (refreshError) {
      processarFila(refreshError);

      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
