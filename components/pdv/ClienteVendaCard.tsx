import {
  CircleUserRound,
  UserRoundPlus,
  X,
} from "lucide-react";

import type { Cliente } from "../../types";

interface ClienteVendaCardProps {
  cliente: Cliente | null;
  onSelecionar: () => void;
  onRemover: () => void;
}

export function ClienteVendaCard({
  cliente,
  onSelecionar,
  onRemover,
}: ClienteVendaCardProps) {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--text-muted)]">
            <CircleUserRound size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Cliente
            </p>

            {cliente ? (
              <strong className="mt-0.5 block truncate text-sm font-semibold text-[var(--text-strong)]">
                {cliente.nome}
              </strong>
            ) : (
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                Consumidor final
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {cliente && (
            <button
              type="button"
              onClick={onRemover}
              aria-label="Remover cliente"
              title="Remover cliente"
              className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] p-2 text-[var(--text-muted)] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20"
            >
              <X size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={onSelecionar}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
          >
            <UserRoundPlus size={16} />

            <span>
              {cliente ? "Alterar" : "Identificar"}
            </span>

            <kbd className="rounded border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
              F5
            </kbd>
          </button>
        </div>
      </div>
    </section>
  );
}