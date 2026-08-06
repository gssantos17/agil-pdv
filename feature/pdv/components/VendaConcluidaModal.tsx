import {
  Banknote,
  CheckCircle2,
  LoaderCircle,
  Printer,
  ShoppingCart,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";

import type { Venda } from "../../../types";

interface VendaConcluidaModalProps {
  aberto: boolean;
  venda: Venda | null;
  totalPago: number;
  troco: number;
  carregandoComprovante?: boolean;
  onNovaVenda: () => void;
  onVisualizarImprimir?: () => void;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function VendaConcluidaModal({
  aberto,
  venda,
  totalPago,
  troco,
  carregandoComprovante = false,
  onNovaVenda,
  onVisualizarImprimir,
}: VendaConcluidaModalProps) {
  if (!venda) {
    return null;
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={onNovaVenda}
      bloqueado={carregandoComprovante}
      largura="md"
      titulo="Venda concluída"
      descricao={`Venda #${venda.numeroSequencial} registrada com sucesso.`}
      icon={CheckCircle2}
      footer={
        <>
          {onVisualizarImprimir && (
            <button
              type="button"
              onClick={onVisualizarImprimir}
              disabled={carregandoComprovante}
              className="inline-flex min-w-48 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {carregandoComprovante ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Printer size={17} />
              )}

              {carregandoComprovante
                ? "Carregando..."
                : "Visualizar e imprimir"}
            </button>
          )}

          <button
            type="button"
            onClick={onNovaVenda}
            disabled={carregandoComprovante}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            <ShoppingCart size={17} />
            Nova venda
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-6 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <CheckCircle2 size={30} />
          </div>

          <p className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            Venda registrada com sucesso
          </p>

          <strong className="mt-1 text-2xl font-semibold text-[var(--text-strong)]">
            Venda #{venda.numeroSequencial}
          </strong>

          <span className="mt-2 text-xs text-[var(--text-muted)]">
            {formatadorData.format(
              new Date(venda.dataHora)
            )}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Total da venda
            </p>

            <strong className="mt-1 block text-xl font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(venda.total)}
            </strong>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Total pago
            </p>

            <strong className="mt-1 block text-xl font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(totalPago)}
            </strong>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
              <Banknote size={19} />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Troco
              </p>

              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Valor a devolver ao cliente.
              </p>
            </div>
          </div>

          <strong
            className={[
              "text-xl font-semibold",
              troco > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-[var(--text-strong)]",
            ].join(" ")}
          >
            {formatadorMoeda.format(troco)}
          </strong>
        </div>

        <div className="rounded-lg border border-[var(--border)] p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            Resumo
          </p>

          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">
                Itens
              </dt>

              <dd className="font-semibold text-[var(--text-strong)]">
                {venda.itens.reduce(
                  (total, item) =>
                    total + item.quantidade,
                  0
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">
                Subtotal
              </dt>

              <dd className="font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  venda.subtotal
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">
                Desconto
              </dt>

              <dd
                className={[
                  "font-semibold",
                  venda.desconto > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-[var(--text-strong)]",
                ].join(" ")}
              >
                {venda.desconto > 0 ? "- " : ""}

                {formatadorMoeda.format(
                  venda.desconto
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-2">
              <dt className="font-semibold text-[var(--text-strong)]">
                Total
              </dt>

              <dd className="font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(venda.total)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </ModalBase>
  );
}