interface StatusPillProps {
  ativo: boolean;
  ativoLabel?: string;
  inativoLabel?: string;
  activeLabel?: string;
  inactiveLabel?: string;
  onClick?: () => void;
  className?: string;
}

export function StatusPill({
  ativo,
  ativoLabel,
  inativoLabel,
  activeLabel,
  inactiveLabel,
  onClick,
  className = "",
}: StatusPillProps) {
  const resolvedAtivoLabel = activeLabel ?? ativoLabel ?? "Ativo";
  const resolvedInativoLabel = inactiveLabel ?? inativoLabel ?? "Inativo";

  const baseClasses = [
    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold transition",
    ativo
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
      : "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300",
    className,
  ].join(" ");

  const label = ativo ? resolvedAtivoLabel : resolvedInativoLabel;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={baseClasses}
      >
        {label}
      </button>
    );
  }

  return <span className={baseClasses}>{label}</span>;
}
