import type { LucideIcon } from "lucide-react";

import { Link } from "react-router-dom";

interface AtalhoCardProps {
  titulo: string;
  descricao: string;
  path: string;
  icon: LucideIcon;
  desabilitado?: boolean;
  motivoDesabilitado?: string;
  destaque?: boolean;
}

export function AtalhoCard({
  titulo,
  descricao,
  path,
  icon: Icon,
  desabilitado = false,
  motivoDesabilitado = "Ação indisponível no momento.",
  destaque = false,
}: AtalhoCardProps) {
  const conteudo = (
    <>
      <div
        className={[
          "mb-4 flex h-11 w-11 items-center justify-center rounded-lg transition",
          destaque
            ? "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900"
            : "bg-[var(--surface-secondary)] text-[var(--text-strong)]",
        ].join(" ")}
      >
        <Icon size={21} />
      </div>

      <h3 className="text-sm font-semibold text-[var(--text-strong)]">
        {titulo}
      </h3>

      <p className="mt-1 text-sm leading-5 text-[var(--text-muted)]">
        {desabilitado
          ? motivoDesabilitado
          : descricao}
      </p>
    </>
  );

  if (desabilitado) {
    return (
      <div
        title={motivoDesabilitado}
        aria-disabled="true"
        className="cursor-not-allowed rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 opacity-55"
      >
        {conteudo}
      </div>
    );
  }

  return (
    <Link
      to={path}
      className={[
        "group rounded-xl border p-4 shadow-[var(--shadow-sm)] transition",
        "hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]",
        destaque
          ? "border-slate-300 bg-slate-50 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-slate-600"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]",
      ].join(" ")}
    >
      {conteudo}
    </Link>
  );
}