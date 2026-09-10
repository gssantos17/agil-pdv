interface PdvHeaderProps {
  caixaId: number;
}

export function PdvHeader({
  caixaId,
}: PdvHeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 shadow-[var(--shadow-sm)]">
      <div>
        <h1 className="text-sm font-semibold text-[var(--text-strong)]">
          PDV
        </h1>

        <p className="text-xs text-[var(--text-muted)]">
          Ponto de venda
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          Caixa aberto
        </span>

        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
          Caixa #{caixaId}
        </span>
      </div>
    </header>
  );
}