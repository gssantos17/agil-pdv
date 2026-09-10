import type { CrudSummaryCard } from "../../../components/crud/PaginaCrud";

interface UsuariosResumoProps {
  cards: CrudSummaryCard[];
}

export function UsuariosResumo({ cards }: UsuariosResumoProps) {
  return (
    <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] transition hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[var(--text-muted)]">
                {card.label}
              </p>

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                <Icon size={18} className={card.tone === "default" ? "text-[var(--text-muted)]" : card.tone === "emerald" ? "text-emerald-400" : card.tone === "amber" ? "text-amber-400" : card.tone === "sky" ? "text-sky-400" : "text-red-400"} />
              </div>
            </div>

            <strong className="mt-4 block text-2xl font-semibold tracking-tight text-[var(--text-strong)]">
              {card.value}
            </strong>

            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {card.hint}
            </p>
          </div>
        );
      })}
    </section>
  );
}
