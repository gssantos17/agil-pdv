import {
  ArrowLeftRight,
  CircleDollarSign,
  Clock3,
  LoaderCircle,
  LockKeyhole,
  ShoppingCart,
  WalletCards,
} from "lucide-react";

import { Link } from "react-router-dom";

import type { Caixa } from "../../types";

interface CaixaStatusCardProps {
  caixaAtual: Caixa | null;
  loading: boolean;
  onAbrirCaixa: () => void;
}

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function CaixaStatusCard({
  caixaAtual,
  loading,
  onAbrirCaixa,
}: CaixaStatusCardProps) {
  if (loading && !caixaAtual) {
    return (
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        <div className="flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-muted)]">
            <LoaderCircle
              size={21}
              className="animate-spin"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--text-strong)]">
              Consultando caixa
            </p>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Aguarde enquanto verificamos a operação atual.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!caixaAtual) {
    return (
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        <div className="flex flex-col justify-between gap-6 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-strong)]">
              <LockKeyhole size={23} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                  Caixa atual
                </h2>

                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  Fechado
                </span>
              </div>

              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Nenhum caixa aberto para este operador.
              </p>

              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Abra um caixa para registrar vendas e movimentações.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAbrirCaixa}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:ring-4 focus-visible:ring-slate-500/20 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              <CircleDollarSign size={18} />
              Abrir caixa
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              <WalletCards size={24} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                  Caixa atual
                </h2>

                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-current" />
                  Aberto
                </span>
              </div>

              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Operação disponível para vendas e movimentações.
              </p>

              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    Identificação
                  </p>

                  <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
                    Caixa #{caixaAtual.id}
                  </strong>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    Abertura
                  </p>

                  <strong className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-strong)]">
                    <Clock3 size={15} />

                    {formatadorData.format(
                      new Date(caixaAtual.dataAbertura)
                    )}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <Link
              to="/pdv"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              <ShoppingCart size={17} />
              Nova venda
            </Link>

            <Link
              to="/caixa?acao=movimentar"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
            >
              <ArrowLeftRight size={17} />
              Movimentar
            </Link>

            <Link
              to="/caixa/fechamento"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
            >
              <LockKeyhole size={17} />
              Fechar caixa
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}