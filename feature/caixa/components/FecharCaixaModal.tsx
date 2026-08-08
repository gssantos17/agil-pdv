import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";

import {
  type FormEvent,
} from "react";

import { toast } from "sonner";

import { ModalBase } from "../../../components/ModalBase";

import { useCaixaStore } from "../store/caixa-store";

interface FecharCaixaModalProps {
  aberto: boolean;
  valorFechamentoInformado: number;
  valorEsperado: number;
  diferenca: number;
  onClose: () => void;
  onFechado?: () => void;
}

const formatadorMoeda =
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

export function FecharCaixaModal({
  aberto,
  valorFechamentoInformado,
  valorEsperado,
  diferenca,
  onClose,
  onFechado,
}: FecharCaixaModalProps) {
  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const fecharCaixa = useCaixaStore(
    (state) => state.fechar
  );

  const loading = useCaixaStore(
    (state) => state.loading
  );

  const possuiDiferenca =
    Math.abs(diferenca) > 0.009;

  const possuiSobra =
    possuiDiferenca &&
    diferenca > 0;

  const possuiFalta =
    possuiDiferenca &&
    diferenca < 0;

  function handleClose() {
    if (loading) {
      return;
    }

    onClose();
  }

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    if (!caixaAtual) {
      return;
    }

    try {
      await fecharCaixa({
        valorFechamentoInformado,
      });

      onClose();
      onFechado?.();

      toast.success(
        "Caixa fechado com sucesso."
      );
    } catch (error) {
      console.error(
        "Erro ao fechar caixa:",
        error
      );

      toast.error(
        "Não foi possível fechar o caixa."
      );
    }
  }

  if (!caixaAtual) {
    return null;
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="md"
      titulo="Confirmar fechamento"
      descricao="Revise os valores antes de encerrar o caixa."
      icon={LockKeyhole}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Revisar
          </button>

          <button
            type="submit"
            form="form-fechar-caixa"
            disabled={loading}
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <LockKeyhole size={17} />
            )}

            {loading
              ? "Fechando..."
              : "Confirmar fechamento"}
          </button>
        </>
      }
    >
      <form
        id="form-fechar-caixa"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            Operação
          </p>

          <div className="mt-2 flex items-center justify-between gap-4">
            <div>
              <strong className="block text-sm font-semibold text-[var(--text-strong)]">
                Caixa #{caixaAtual.id}
              </strong>

              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Última conferência antes do encerramento.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-current" />
              Aberto
            </span>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-[var(--border)]">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-sm text-[var(--text-muted)]">
              Saldo esperado
            </span>

            <strong className="text-sm font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                valorEsperado
              )}
            </strong>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] px-4 py-3">
            <span className="text-sm text-[var(--text-muted)]">
              Valor contado
            </span>

            <strong className="text-sm font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                valorFechamentoInformado
              )}
            </strong>
          </div>

          <div className="border-t border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-[var(--text-strong)]">
                Diferença
              </span>

              <strong
                className={[
                  "text-lg font-semibold",
                  !possuiDiferenca
                    ? "text-emerald-600 dark:text-emerald-400"
                    : possuiSobra
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-red-600 dark:text-red-400",
                ].join(" ")}
              >
                {formatadorMoeda.format(
                  diferenca
                )}
              </strong>
            </div>

            <div
              className={[
                "mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs font-medium",
                !possuiDiferenca
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : possuiSobra
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                    : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
              ].join(" ")}
            >
              {!possuiDiferenca ? (
                <CheckCircle2
                  size={16}
                  className="shrink-0"
                />
              ) : (
                <CircleAlert
                  size={16}
                  className="shrink-0"
                />
              )}

              <span>
                {!possuiDiferenca
                  ? "O valor contado corresponde ao saldo esperado."
                  : possuiSobra
                    ? `Existe uma sobra de ${formatadorMoeda.format(
                        Math.abs(diferenca)
                      )}.`
                    : `Existe uma falta de ${formatadorMoeda.format(
                        Math.abs(diferenca)
                      )}.`}
              </span>
            </div>
          </div>
        </section>

        {possuiFalta && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-semibold">
                Fechamento com diferença
              </p>

              <p className="mt-1 text-xs leading-5">
                O valor contado é inferior ao saldo esperado. Confirme
                somente se a divergência já foi revisada.
              </p>
            </div>
          </div>
        )}

        {possuiSobra && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-semibold">
                Fechamento com diferença
              </p>

              <p className="mt-1 text-xs leading-5">
                O valor contado é superior ao saldo esperado. Confirme
                somente se a divergência já foi revisada.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Esta ação encerra o caixa.
            </p>

            <p className="mt-1 text-xs leading-5">
              Após a confirmação, novas vendas e movimentações só poderão
              ser realizadas após a abertura de outro caixa.
            </p>
          </div>
        </div>
      </form>
    </ModalBase>
  );
}