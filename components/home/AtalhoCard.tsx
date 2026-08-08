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
  const destaqueAtivo =
    destaque && !desabilitado;

  const conteudo = (
    <>
      <div
        className={[
          "mb-4 flex h-11 w-11 items-center justify-center rounded-lg transition",
          desabilitado
            ? "bg-[var(--surface-secondary)] text-[var(--text-muted)]"
            : destaqueAtivo
              ? "bg-white/20 text-white"
              : "bg-[var(--surface-secondary)] text-[var(--text-strong)]",
        ].join(" ")}
      >
        <Icon size={21} />
      </div>

      <h3
        className={[
          "text-sm font-semibold",
          destaqueAtivo
            ? "text-white"
            : desabilitado
              ? "text-[var(--text-muted)]"
              : "text-[var(--text-strong)]",
        ].join(" ")}
      >
        {titulo}
      </h3>

      <p
        className={[
          "mt-1 text-sm leading-5",
          destaqueAtivo
            ? "text-white/80"
            : "text-[var(--text-muted)]",
        ].join(" ")}
      >
        {desabilitado
          ? motivoDesabilitado
          : descricao}
      </p>
    </>
  );

  if (desabilitado) {
    return (
      <div
        aria-disabled="true"
        title={motivoDesabilitado}
        className="cursor-not-allowed rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 opacity-60 shadow-[var(--shadow-sm)]"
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
        destaqueAtivo
          ? "border-[rgba(69,172,93,0.65)] bg-[#45AC5D] hover:border-[rgba(69,172,93,0.95)] hover:bg-[#3FA456] hover:shadow-[0_8px_24px_rgba(69,172,93,0.20)]"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]",
      ].join(" ")}
    >
      {conteudo}
    </Link>
  );
}