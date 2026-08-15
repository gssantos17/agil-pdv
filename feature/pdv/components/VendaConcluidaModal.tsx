import {
  Banknote,
  CalendarClock,
  ReceiptText,
  ShoppingCart,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";
import { AcoesVendaFooter } from "../../venda//components/AcoesVendaFooter";

import type { Venda } from "../../../types";

interface VendaConcluidaModalProps {
  aberto: boolean;
  venda: Venda | null;
  totalPago: number;
  troco: number;

  acaoComprovanteEmAndamento?:
    | "baixar"
    | "imprimir"
    | null;

  onNovaVenda: () => void;
  onBaixar: () => void | Promise<void>;
  onImprimir: () => void | Promise<void>;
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
  acaoComprovanteEmAndamento = null,
  onNovaVenda,
  onBaixar,
  onImprimir,
}: VendaConcluidaModalProps) {
  if (!venda) {
    return null;
  }

  const quantidadeItens = venda.itens.reduce(
    (total, item) =>
      total + item.quantidade,
    0
  );

  const possuiDesconto =
    venda.desconto > 0;

  const possuiTroco =
    troco > 0;

  const processando =
    acaoComprovanteEmAndamento !== null;

  return (
    <ModalBase
      aberto={aberto}
      onClose={onNovaVenda}
      bloqueado={processando}
      largura="md"
      titulo={`Venda #${venda.numeroSequencial}`}
      descricao="Operação concluída com sucesso."
      icon={ReceiptText}
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <AcoesVendaFooter
            onBaixar={onBaixar}
            onImprimir={onImprimir}
            acaoEmAndamento={
              acaoComprovanteEmAndamento
            }
          />

          <button
            type="button"
            onClick={onNovaVenda}
            disabled={processando}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            <ShoppingCart size={17} />
            Nova venda
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Total da venda
              </p>

              <strong className="mt-2 block text-3xl font-semibold tracking-tight text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  venda.total
                )}
              </strong>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <ReceiptText size={20} />
            </div>
          </div>

          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <CalendarClock size={15} />

              <span>
                {formatadorData.format(
                  new Date(venda.dataHora)
                )}
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
            Venda finalizada e registrada com sucesso.
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border)] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Valor pago
            </p>

            <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                totalPago
              )}
            </strong>
          </div>

          <div
            className={[
              "rounded-lg border p-4",
              possuiTroco
                ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                : "border-[var(--border)]",
            ].join(" ")}
          >
            <p
              className={[
                "text-xs font-medium uppercase tracking-wide",
                possuiTroco
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-[var(--text-muted)]",
              ].join(" ")}
            >
              Troco
            </p>

            <strong
              className={[
                "mt-1 block text-lg font-semibold",
                possuiTroco
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-[var(--text-strong)]",
              ].join(" ")}
            >
              {formatadorMoeda.format(troco)}
            </strong>
          </div>
        </section>

        {possuiTroco && (
          <section className="flex items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                <Banknote size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                  Troco ao cliente
                </p>

                <p className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                  Valor que deve ser devolvido
                </p>
              </div>
            </div>

            <strong className="shrink-0 text-lg font-semibold text-emerald-700 dark:text-emerald-300">
              {formatadorMoeda.format(
                troco
              )}
            </strong>
          </section>
        )}

        <section className="overflow-hidden rounded-lg border border-[var(--border)]">
          <header className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Detalhes da venda
            </p>
          </header>

          <dl className="divide-y divide-[var(--border)] px-4">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-[var(--text-muted)]">
                Quantidade de itens
              </dt>

              <dd className="text-sm font-semibold text-[var(--text-strong)]">
                {quantidadeItens}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-[var(--text-muted)]">
                Subtotal
              </dt>

              <dd className="text-sm font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  venda.subtotal
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-[var(--text-muted)]">
                Desconto
              </dt>

              <dd
                className={[
                  "text-sm font-semibold",
                  possuiDesconto
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-[var(--text-muted)]",
                ].join(" ")}
              >
                {possuiDesconto
                  ? "- "
                  : ""}

                {formatadorMoeda.format(
                  venda.desconto
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-semibold text-[var(--text-strong)]">
                Total
              </dt>

              <dd className="text-base font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  venda.total
                )}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </ModalBase>
  );
}