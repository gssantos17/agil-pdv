import type { LucideIcon } from "lucide-react";

interface ResumoCard {
  label: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  tone: "default" | "emerald" | "amber" | "sky";
}

interface ResumoProdutosProps {
  cards: ResumoCard[];
}

const estilosPorTom = {
  default: "border-[var(--border)] bg-[var(--surface)] text-[var(--text-strong)]",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
  amber: "border-amber-200 bg-amber-50 text-amber-900",
  sky: "border-sky-200 bg-sky-50 text-sky-900",
};

export function ResumoProdutos({ cards }: ResumoProdutosProps) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, hint, icon: Icon, tone }) => (
        <div
          key={label}
          className={`rounded-xl border p-4 ${estilosPorTom[tone]}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--text-muted)]">{label}</p>
              <p className="mt-2 text-2xl font-semibold">{value}</p>
            </div>
            <div className="rounded-lg bg-white/60 p-2 shadow-sm ring-1 ring-black/5">
              <Icon size={18} />
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">{hint}</p>
        </div>
      ))}
    </div>
  );
}
