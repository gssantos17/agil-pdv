import {
  forwardRef,
  type InputHTMLAttributes,
} from "react";

interface WeightInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange" | "type"
  > {
  value: string;
  onChange: (value: string) => void;
}

function formatarPeso(valor: string): string {
  const apenasNumeros = valor.replace(/\D/g, "");

  if (!apenasNumeros) {
    return "";
  }

  const valorNumerico =
    Number(apenasNumeros) / 1000;

  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(valorNumerico);
}

export function converterPesoParaNumero(
  valor: string
): number {
  const apenasNumeros = valor.replace(/\D/g, "");

  if (!apenasNumeros) {
    return 0;
  }

  return Number(apenasNumeros) / 1000;
}

export const WeightInput = forwardRef<
  HTMLInputElement,
  WeightInputProps
>(function WeightInput(
  {
    value,
    onChange,
    className,
    disabled,
    ...props
  },
  ref
) {
  return (
    <div className="relative w-28">
      <span className="pointer-events-none absolute left-2 top-1/2 z-10 -translate-y-1/2 text-xs font-medium text-[var(--text-muted)]">
        kg
      </span>

      <input
        {...props}
        ref={ref}
        type="text"
        inputMode="numeric"
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(
            formatarPeso(event.target.value)
          );
        }}
        className={[
          "w-full rounded-lg border border-[var(--border)]",
          "bg-[var(--surface)] py-2 pl-8 pr-2",
          "text-center text-sm font-semibold",
          "text-[var(--text-strong)] outline-none transition",
          "placeholder:text-[var(--text-muted)]",
          "focus:border-[var(--border-strong)]",
          "focus:ring-4 focus:ring-slate-500/10",
          "disabled:cursor-not-allowed disabled:opacity-60",
          className ?? "",
        ].join(" ")}
      />
    </div>
  );
});