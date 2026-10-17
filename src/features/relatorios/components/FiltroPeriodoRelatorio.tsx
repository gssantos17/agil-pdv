import { CalendarDays, Search } from "lucide-react";
import type { FormEvent, ReactNode } from "react";

interface FiltroPeriodoRelatorioProps {
  dataInicio: string;
  dataFim: string;
  dataMaxima: string;
  carregando: boolean;
  onDataInicioChange: (data: string) => void;
  onDataFimChange: (data: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

export function FiltroPeriodoRelatorio({
  dataInicio,
  dataFim,
  dataMaxima,
  carregando,
  onDataInicioChange,
  onDataFimChange,
  onSubmit,
  children,
}: FiltroPeriodoRelatorioProps) {
  return (
    <section className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={onSubmit}
      >
        <label className="flex-1 text-sm font-medium text-[var(--text-strong)]">
          <span className="mb-1.5 flex items-center gap-2">
            <CalendarDays size={16} />
            Data inicial
          </span>
          <input
            type="date"
            value={dataInicio}
            max={dataFim}
            onChange={(event) => onDataInicioChange(event.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm"
          />
        </label>

        <label className="flex-1 text-sm font-medium text-[var(--text-strong)]">
          <span className="mb-1.5 flex items-center gap-2">
            <CalendarDays size={16} />
            Data final
          </span>
          <input
            type="date"
            value={dataFim}
            min={dataInicio}
            max={dataMaxima}
            onChange={(event) => onDataFimChange(event.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm"
          />
        </label>

        <button
          type="submit"
          disabled={carregando || !dataInicio || !dataFim}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <Search size={17} />
          {carregando ? "Carregando..." : "Gerar relatório"}
        </button>
        {children}
      </form>
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        O período máximo permitido é de 366 dias. As datas consideram o fuso horário da loja.
      </p>
    </section>
  );
}
