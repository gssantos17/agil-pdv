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
    <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <header className="border-b border-[var(--border)] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-strong)]">
              Resumo da venda
            </h2>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Valores da operação atual
            </p>
          </div>

          <div className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            {possuiItens ? "Em aberto" : "Vazia"}
          </div>
        </div>
      </header>

      <div className="px-5 py-5">
        <div className="space-y-3">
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
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BadgePercent size={17} />

          {possuiDesconto
            ? "Alterar desconto"
            : "Aplicar desconto"}
        </button>
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--surface-secondary)] px-5 py-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Total a pagar
            </span>

            {possuiDesconto && (
              <span className="mt-1 block text-xs text-emerald-600 dark:text-emerald-400">
                Desconto aplicado
              </span>
            )}
          </div>

          <strong className="text-2xl font-semibold tracking-tight text-[var(--text-strong)]">
            {formatadorMoeda.format(total)}
          </strong>
        </div>

        <button
          type="button"
          onClick={onIrParaPagamento}
          disabled={!podePagar}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
        >
          <WalletCards size={18} />
          Ir para pagamento
        </button>
      </div>
    </section>
  );
}