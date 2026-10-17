import { Database, LoaderCircle } from "lucide-react";
import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";

import { backupService } from "../../services/backupService";

interface ApiErrorBody {
  mensagem?: string;
}

export function BackupManualCard() {
  const [executando, setExecutando] = useState(false);

  async function executarBackup() {
    if (executando) return;

    const confirmado = window.confirm(
      "Deseja iniciar agora um backup do banco de dados? A operação pode levar alguns minutos.",
    );
    if (!confirmado) return;

    setExecutando(true);
    try {
      const resposta = await backupService.criarManual();
      toast.success(resposta.mensagem || "Backup concluído com sucesso.", {
        description: resposta.dados.arquivo
          ? `Arquivo salvo em ${resposta.dados.diretorio}\\${resposta.dados.arquivo}`
          : resposta.dados.diretorio,
        duration: 8000,
      });
    } catch (error: unknown) {
      const mensagem = axios.isAxiosError<ApiErrorBody>(error)
        ? error.response?.data?.mensagem
        : undefined;

      toast.error("Não foi possível concluir o backup manual.", {
        description: mensagem || "Confira o log em C:\\Caddy\\backups\\backup.log.",
        duration: 10000,
      });
    } finally {
      setExecutando(false);
    }
  }

  return (
    <section
      aria-labelledby="backup-manual-titulo"
      className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
            <Database size={20} aria-hidden="true" />
          </div>
          <div>
            <h2
              id="backup-manual-titulo"
              className="text-sm font-semibold text-[var(--text-strong)]"
            >
              Backup do banco de dados
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--text-muted)]">
              Gere agora uma cópia criptografada do banco. O processo pode levar alguns minutos.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void executarBackup()}
          disabled={executando}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#45AC5D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3FA456] disabled:cursor-wait disabled:opacity-60"
        >
          {executando ? (
            <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
          ) : (
            <Database size={17} aria-hidden="true" />
          )}
          {executando ? "Gerando backup…" : "Fazer backup agora"}
        </button>
      </div>
    </section>
  );
}
