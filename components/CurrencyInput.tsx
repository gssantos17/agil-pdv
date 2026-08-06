import {
  forwardRef,
  type InputHTMLAttributes,
} from "react";

interface CurrencyInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange" | "type"
  > {
  value: string;
  onChange: (value: string) => void;
}

function formatarValorMonetario(valor: string): string {
  const apenasNumeros = valor.replace(/\D/g, "");

  if (!apenasNumeros) {
    return "";
  }

  const valorNumerico = Number(apenasNumeros) / 100;

  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valorNumerico);
}

export function converterMoedaParaNumero(
  valor: string
): number {
  const apenasNumeros = valor.replace(/\D/g, "");

  if (!apenasNumeros) {
    return 0;
  }

  return Number(apenasNumeros) / 100;
}

export const CurrencyInput = forwardRef<
  HTMLInputElement,
  CurrencyInputProps
>(function CurrencyInput(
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
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[var(--text-muted)]">
        R$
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
            formatarValorMonetario(event.target.value)
          );
        }}
        className={[
          "w-full rounded-lg border border-[var(--border)]",
          "bg-[var(--surface)] py-3 pl-10 pr-4",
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