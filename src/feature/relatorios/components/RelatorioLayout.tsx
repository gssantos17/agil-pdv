import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface RelatorioLayoutProps {
  titulo: string;
  descricao: string;
  children: ReactNode;
}

interface IndicadorRelatorioProps {
  titulo: string;
  valor: string;
  descricao: string;
  icon: LucideIcon;
}

interface SecaoRelatorioProps {
  titulo: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function RelatorioLayout({
  titulo,
  descricao,
  children,
}: RelatorioLayoutProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-sm font-medium text-[var(--text-muted)]">Análises</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
          {titulo}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          {descricao}
        </p>
      </header>
      {children}
    </div>
  );
}

export function IndicadorRelatorio({
  titulo,
  valor,
  descricao,
  icon: Icon,
}: IndicadorRelatorioProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
        <Icon size={18} />
      </span>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
        {titulo}
      </p>
      <p className="mt-2 text-2xl font-semibold text-[var(--text-strong)]">
        {valor}
      </p>
      <p className="mt-1 text-sm text-[var(--text-muted)]">{descricao}</p>
    </div>
  );
}

export function SecaoRelatorio({
  titulo,
  icon: Icon,
  children,
}: SecaoRelatorioProps) {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-strong)]">
        <Icon size={19} />
        {titulo}
      </h2>
      {children}
    </section>
  );
}
