import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Banknote,
  LoaderCircle,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";

import {
  TipoMovimentacaoCaixa,
  type MovimentarCaixaRequest,
} from "../../../types";

interface ConfirmarMovimentacaoCaixaModalProps {
  aberto: boolean;
  movimentacao: MovimentarCaixaRequest | null;
  carregando: boolean;
  onVoltar: () => void;
  onConfirmar: () => void | Promise<void>;
}

const formatadorMoeda = new Intl.NumberFormat(
  "pt-BR",
  {
    style: "currency",
    currency: "BRL",
  }
);

export function ConfirmarMovimentacaoCaixaModal({
  aberto,
  movimentacao,
  carregando,
  onVoltar,
  onConfirmar,
}: ConfirmarMovimentacaoCaixaModalProps) {
  if (!movimentacao) {
    return null;
  }

  const sangria =
    movimentacao.tipo ===
    TipoMovimentacaoCaixa.Sangria;

  const Icon = sangria
    ? ArrowUpFromLine
    : ArrowDownToLine;

  const tituloTipo = sangria
    ? "Sangria"
    : "Suprimento";

  return (
    <ModalBase
      aberto={aberto}
      onClose={onVoltar}
      bloqueado={carregando}
      largura="md"
      titulo="Confirmar movimentação"
      descricao="Confira os dados antes de registrar a operação."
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
            onClick={() =>
              void onConfirmar()
            }
            disabled={carregando}
            className={[
              "inline-flex min-w-48 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60",
              sangria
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

            {carregando
              ? "Registrando..."
              : "Confirmar movimentação"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <section
          className={[
            "flex items-center gap-4 rounded-xl border p-4",
            sangria
              ? "border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30"
              : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30",
          ].join(" ")}
        >
          <div
            className={[
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
              sangria
                ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
            ].join(" ")}
          >
            <Icon size={21} />
          </div>

          <div>
            <p
              className={[
                "text-xs font-medium uppercase tracking-wide",
                sangria
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400",
              ].join(" ")}
            >
              Tipo de movimentação
            </p>

            <strong
              className={[
                "mt-1 block text-base font-semibold",
                sangria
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
              <dt className="text-sm text-[var(--text-muted)]">
                Valor
              </dt>

              <dd
                className={[
                  "text-lg font-semibold",
                  sangria
                    ? "text-red-600 dark:text-red-400"
                    : "text-emerald-600 dark:text-emerald-400",
                ].join(" ")}
              >
                {sangria ? "- " : "+ "}

                {formatadorMoeda.format(
                  movimentacao.valor
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <dt className="text-sm text-[var(--text-muted)]">
                Forma
              </dt>

              <dd className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]">
                <Banknote size={16} />

                Dinheiro
              </dd>
            </div>

            <div className="px-4 py-3.5">
              <dt className="text-sm text-[var(--text-muted)]">
                Observação
              </dt>

              <dd className="mt-1.5 text-sm font-medium leading-6 text-[var(--text-strong)]">
                {movimentacao.observacao ||
                  "Nenhuma observação informada."}
              </dd>
            </div>
          </dl>
        </section>

        <p className="text-xs leading-5 text-[var(--text-muted)]">
          Confira os dados com atenção. A movimentação
          será registrada no caixa atual após a confirmação.
        </p>
      </div>
    </ModalBase>
  );
}