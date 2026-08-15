interface PdvHeaderProps {
  caixaId: number;
}

export function PdvHeader({
  caixaId,
}: PdvHeaderProps) {
  return (
    <header className="mb-4 flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-3">
        <div className="text-sm font-semibold text-[var(--text-strong)]">Nova venda</div>
        <span className="text-xs text-[var(--text-muted)]">Operação em andamento</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          Caixa aberto
        </span>

        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
          #{caixaId}
        </span>
      </div>
    </header>
  );
}