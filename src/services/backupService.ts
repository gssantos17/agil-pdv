import type { ApiResponse } from "../types";
import { api } from "./api";

export interface BackupManualResponse {
  arquivo: string;
  diretorio: string;
  concluidoEm: string;
}

export const backupService = {
  async criarManual(): Promise<ApiResponse<BackupManualResponse>> {
    const { data } = await api.post<ApiResponse<BackupManualResponse>>(
      "/backups/manual",
      undefined,
      { timeout: 181 * 60 * 1000 },
    );
    return data;
  },
};
