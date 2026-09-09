import { AlertTriangle } from "lucide-react";

import { ModalBase } from "./ModalBase";

interface ConfirmStatusModalProps {
  aberto: boolean;
  titulo: string;
  descricao: string;
  entidade: string;
  statusAtual: string;
  proximoStatus: string;
  statusAtualAtivo: boolean;
  proximoStatusAtivo: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmStatusModal({
  aberto,
  titulo,
  descricao,
  entidade,
  statusAtual,
  proximoStatus,
  statusAtualAtivo,
  proximoStatusAtivo,
  onClose,
  onConfirm,
}: ConfirmStatusModalProps) {
  return (
    <ModalBase
      aberto={aberto}
      onClose={onClose}
      largura="sm"
      titulo={titulo}
      descricao={descricao}
      icon={AlertTriangle}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            Confirmar
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-sm text-[var(--text)]">
            Você está alterando a entidade

            <span className="ml-1 font-semibold text-[var(--text-strong)]">
              {entidade}
            </span>
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Status atual
            </div>

            <span
              className={[
                "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                statusAtualAtivo
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
              ].join(" ")}
            >
              {statusAtual}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Próximo status
            </div>

            <span
              className={[
                "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                proximoStatusAtivo
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
              ].join(" ")}
            >
              {proximoStatus}
            </span>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}
