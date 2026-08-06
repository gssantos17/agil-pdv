interface PdvHeaderProps {
  caixaId: number;
}

export function PdvHeader({
  caixaId,
}: PdvHeaderProps) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm font-medium text-[var(--text-muted)]">
          Operação
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
          Nova venda
        </h1>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Caixa #{caixaId} aberto e disponível.
        </p>
      </div>

      <div className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
        <span className="h-2 w-2 rounded-full bg-current" />

        Caixa aberto
      </div>
    </header>
  );
}