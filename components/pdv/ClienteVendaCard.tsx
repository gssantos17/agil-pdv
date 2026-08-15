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
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Cliente</p>
          {cliente ? (
            <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">{cliente.nome}</strong>
          ) : (
            <p className="mt-1 text-sm text-[var(--text-muted)]">Consumidor final</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {cliente && (
            <button type="button" onClick={onRemover} aria-label="Remover cliente" title="Remover cliente" className="rounded-lg border border-red-200 px-2 py-1 text-sm text-red-600">Remover</button>
          )}

          <button type="button" onClick={onSelecionar} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-3 py-1 text-sm font-semibold text-white transition hover:bg-slate-600">
            <UserRoundPlus size={14} />
            <span className="hidden sm:inline">Identificar</span>
            <kbd className="ml-2 rounded border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">F2</kbd>
          </button>
        </div>
      </div>
    </section>
  );
}