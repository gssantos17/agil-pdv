import {
  BadgePercent,
  WalletCards,
} from "lucide-react";

interface ResumoVendaCardProps {
  subtotal: number;
  desconto: number;
  total: number;
  possuiItens: boolean;
  onAplicarDesconto: () => void;
  onIrParaPagamento: () => void;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function ResumoVendaCard({
  subtotal,
  desconto,
  total,
  possuiItens,
  onAplicarDesconto,
  onIrParaPagamento,
}: ResumoVendaCardProps) {
  const podePagar = possuiItens && total > 0;

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
        Resumo
      </p>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">
            Subtotal
          </span>

          <strong className="font-semibold text-[var(--text-strong)]">
            {formatadorMoeda.format(subtotal)}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-muted)]">
            Desconto
          </span>

          <strong
            className={[
              "font-semibold",
              desconto > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-[var(--text-strong)]",
            ].join(" ")}
          >
            {desconto > 0 ? "- " : ""}
            {formatadorMoeda.format(desconto)}
          </strong>
        </div>

        <button
          type="button"
          onClick={onAplicarDesconto}
          disabled={!possuiItens}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BadgePercent size={17} />

          {desconto > 0
            ? "Alterar desconto"
            : "Aplicar desconto"}
        </button>

        <div className="border-t border-[var(--border)] pt-4">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-[var(--text-strong)]">
              Total
            </span>

            <strong className="text-xl font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(total)}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={onIrParaPagamento}
          disabled={!podePagar}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
        >
          <WalletCards size={18} />
          Ir para pagamento
        </button>
      </div>
    </section>
  );
}