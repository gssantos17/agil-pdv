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
  const possuiDesconto = desconto > 0;

  return (
    <section className="flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="flex flex-1 flex-col px-5 py-6">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Total
          </span>

          <strong className="mt-3 block text-4xl font-bold tracking-tight text-[var(--text-strong)]">
            {formatadorMoeda.format(total)}
          </strong>
        </div>

        <div className="mt-8 space-y-3 border-t border-[var(--border)] pt-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-[var(--text-muted)]">
              Subtotal
            </span>

            <span className="text-sm font-medium text-[var(--text-strong)]">
              {formatadorMoeda.format(subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-[var(--text-muted)]">
              Desconto
            </span>

            <span
              className={[
                "text-sm font-medium",
                possuiDesconto
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-[var(--text-muted)]",
              ].join(" ")}
            >
              {possuiDesconto ? "- " : ""}
              {formatadorMoeda.format(desconto)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onAplicarDesconto}
          disabled={!possuiItens}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BadgePercent size={17} />

          {possuiDesconto
            ? "Alterar desconto"
            : "Aplicar desconto"}
        </button>
      </div>

      <div className="border-t border-[var(--border)] p-5">
        <button
          type="button"
          onClick={onIrParaPagamento}
          disabled={!podePagar}
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-3 text-base font-bold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
        >
          <WalletCards size={20} />
          Finalizar venda
        </button>

        <p className="mt-2 text-center text-xs text-[var(--text-muted)]">
          F10 para pagamento
        </p>
      </div>
    </section>
  );
}