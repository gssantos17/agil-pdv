import {
  ArrowDownCircle,
  ArrowUpCircle,
  LoaderCircle,
  WalletCards,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";

import { TipoMovimentacaoSaldo } from "../../../types";

import type { Cliente } from "../../../types";

interface ConfirmarMovimentacaoSaldoClienteModalProps {
  aberto: boolean;
  cliente: Cliente | null;
  valor: number;
  tipo: TipoMovimentacaoSaldo;
  carregando: boolean;
  onVoltar: () => void;
  onConfirmar: () => void | Promise<void>;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function ConfirmarMovimentacaoSaldoClienteModal({
  aberto,
  cliente,
  valor,
  tipo,
  carregando,
  onVoltar,
  onConfirmar,
}: ConfirmarMovimentacaoSaldoClienteModalProps) {
  if (!cliente) {
    return null;
  }

  const ehDebito = tipo === TipoMovimentacaoSaldo.Debito;
  const Icon = ehDebito ? ArrowDownCircle : ArrowUpCircle;
  const tituloTipo = ehDebito ? "Débito" : "Crédito";
  const novoSaldo = ehDebito
    ? cliente.saldoDevedor + valor
    : Math.max(0, cliente.saldoDevedor - valor);

  return (
    <ModalBase
      aberto={aberto}
      onClose={onVoltar}
      bloqueado={carregando}
      largura="md"
      titulo="Confirmar movimentação"
      descricao="Revise os dados antes de registrar a operação."
      icon={Icon}
      footer={
        <>
          <button
            type="button"
            onClick={onVoltar}
            disabled={carregando}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Voltar
          </button>

          <button
            type="button"
            onClick={() => void onConfirmar()}
            disabled={carregando}
            className={[
              "inline-flex min-w-48 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60",
              ehDebito
                ? "bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
                : "bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500",
            ].join(" ")}
          >
            {carregando && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {carregando ? "Registrando..." : "Confirmar movimentação"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <section
          className={[
            "flex items-center gap-4 rounded-xl border p-4",
            ehDebito
              ? "border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30"
              : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30",
          ].join(" ")}
        >
          <div
            className={[
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
              ehDebito
                ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
            ].join(" ")}
          >
            <WalletCards size={21} />
          </div>

          <div>
            <p
              className={[
                "text-xs font-medium uppercase tracking-wide",
                ehDebito
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400",
              ].join(" ")}
            >
              Tipo de movimento
            </p>

            <strong
              className={[
                "mt-1 block text-base font-semibold",
                ehDebito
                  ? "text-red-800 dark:text-red-200"
                  : "text-emerald-800 dark:text-emerald-200",
              ].join(" ")}
            >
              {tituloTipo}
            </strong>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-[var(--border)]">
          <dl className="divide-y divide-[var(--border)]">
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <dt className="text-sm text-[var(--text-muted)]">Cliente</dt>
              <dd className="text-sm font-semibold text-[var(--text-strong)]">{cliente.nome}</dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <dt className="text-sm text-[var(--text-muted)]">Valor</dt>
              <dd
                className={[
                  "text-lg font-semibold",
                  ehDebito
                    ? "text-red-600 dark:text-red-400"
                    : "text-emerald-600 dark:text-emerald-400",
                ].join(" ")}
              >
                {ehDebito ? "- " : "+ "}
                {formatadorMoeda.format(valor)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <dt className="text-sm text-[var(--text-muted)]">Saldo atual</dt>
              <dd className="text-sm font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(cliente.saldoDevedor)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <dt className="text-sm text-[var(--text-muted)]">Saldo após operação</dt>
              <dd className="text-sm font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(novoSaldo)}
              </dd>
            </div>
          </dl>
        </section>

        <p className="text-xs leading-5 text-[var(--text-muted)]">
          Confirme a operação somente após revisar o valor e o tipo do movimento. Essa ação altera o saldo devedor do cliente.
        </p>
      </div>
    </ModalBase>
  );
}
