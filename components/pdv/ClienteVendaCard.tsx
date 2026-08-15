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
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Cliente
          </p>

          <h2 className="mt-1 text-base font-semibold text-[var(--text-strong)]">
            Identificação da venda
          </h2>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
          <CircleUserRound size={20} />
        </div>
      </div>

      {cliente ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white dark:bg-slate-200 dark:text-slate-900">
                {cliente.nome
                  .split(" ")
                  .slice(0, 2)
                  .map((parte) => parte[0])
                  .join("")
                  .toUpperCase() || "CL"}
              </div>

              <div className="min-w-0">
                <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                  {cliente.nome}
                </strong>

                {cliente.apelido && (
                  <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                    {cliente.apelido}
                  </p>
                )}

                <p className="mt-2 text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Cliente #{cliente.id}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRemover}
              aria-label="Remover cliente da venda"
              title="Remover cliente"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--text-strong)]"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-secondary)]/40 p-4 text-center">
          <CircleUserRound
            size={24}
            className="mx-auto text-[var(--text-muted)]"
          />

          <p className="mt-3 text-sm font-semibold text-[var(--text-strong)]">
            Consumidor final
          </p>

          <p className="mt-1 text-xs text-[var(--text-muted)]">
            A venda pode ser realizada sem cliente
            identificado.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onSelecionar}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
      >
        <UserRoundPlus size={17} />

        {cliente
          ? "Trocar cliente"
          : "Selecionar cliente"}
      </button>
    </section>
  );
}