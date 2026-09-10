import {
  ArrowDownToLine,
  ArrowUpFromLine,
  LoaderCircle,
  ReceiptText,
} from "lucide-react";

import { useEffect } from "react";

import { toast } from "sonner";

import {
  TipoMovimentacaoCaixa,
  type MovimentacaoCaixa,
} from "../../../types";

import { useCaixaStore } from "../store/caixa-store";

const formatadorMoeda =
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const formatadorData =
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

function obterDescricaoTipo(
  movimentacao: MovimentacaoCaixa
): string {
  switch (movimentacao.tipo) {
    case TipoMovimentacaoCaixa.Sangria:
      return "Sangria";

    case TipoMovimentacaoCaixa.Suprimento:
      return "Suprimento";

    case TipoMovimentacaoCaixa.RecebimentoFiado:
      return "Recebimento de fiado";

    case TipoMovimentacaoCaixa.PagamentoDespesa:
      return "Pagamento de despesa";

    default:
      return "Movimentação";
  }
}

function movimentacaoEntrada(
  movimentacao: MovimentacaoCaixa
): boolean {
  return (
    movimentacao.tipo ===
      TipoMovimentacaoCaixa.Suprimento ||
    movimentacao.tipo ===
      TipoMovimentacaoCaixa.RecebimentoFiado
  );
}

export function MovimentacoesCaixaCard() {
  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const movimentacoes = useCaixaStore(
    (state) => state.movimentacoes
  );

  const loading = useCaixaStore(
    (state) => state.loadingMovimentacoes
  );

  const caixaId = caixaAtual?.id;

  useEffect(() => {
    if (!caixaId) {
      return;
    }

    async function carregar() {
      try {
        await useCaixaStore
          .getState()
          .buscarMovimentacoes();
      } catch (error) {
        console.error(
          "Erro ao carregar movimentações:",
          error
        );

        toast.error(
          "Não foi possível carregar as movimentações do caixa."
        );
      }
    }

    void carregar();
  }, [caixaId]);

  if (!caixaAtual) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-strong)]">
            Movimentações do caixa
          </h2>

          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Histórico de entradas e retiradas da operação atual.
          </p>
        </div>

        {!loading && (
          <span className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
            {movimentacoes.length}
          </span>
        )}
      </header>

      {loading && (
        <div className="flex min-h-40 items-center justify-center">
          <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Carregando movimentações...
          </div>
        </div>
      )}

      {!loading &&
        movimentacoes.length === 0 && (
          <div className="flex min-h-44 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
              <ReceiptText size={20} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-[var(--text-strong)]">
              Nenhuma movimentação
            </h3>

            <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
              Sangrias e suprimentos registrados
              neste caixa aparecerão aqui.
            </p>
          </div>
        )}

      {!loading &&
        movimentacoes.length > 0 && (
          <div className="divide-y divide-[var(--border)]">
            {movimentacoes.map(
              (movimentacao) => {
                const entrada =
                  movimentacaoEntrada(
                    movimentacao
                  );

                const Icon =
                  entrada
                    ? ArrowDownToLine
                    : ArrowUpFromLine;

                return (
                  <div
                    key={movimentacao.id}
                    className="flex items-start gap-4 px-5 py-4 transition hover:bg-[var(--surface-secondary)]"
                  >
                    <div
                      className={[
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                        entrada
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
                      ].join(" ")}
                    >
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-sm font-semibold text-[var(--text-strong)]">
                              {obterDescricaoTipo(
                                movimentacao
                              )}
                            </strong>

                            <span className="text-xs text-[var(--text-muted)]">
                              #{movimentacao.id}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            {formatadorData.format(
                              new Date(
                                movimentacao.dataHora
                              )
                            )}
                          </p>
                        </div>

                        <strong
                          className={[
                            "shrink-0 text-base font-semibold",
                            entrada
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400",
                          ].join(" ")}
                        >
                          {entrada
                            ? "+ "
                            : "- "}

                          {formatadorMoeda.format(
                            movimentacao.valor
                          )}
                        </strong>
                      </div>

                      {movimentacao.observacao && (
                        <div className="mt-3 rounded-lg bg-[var(--surface-secondary)] px-3 py-2.5">
                          <p className="text-xs leading-5 text-[var(--text-muted)]">
                            {
                              movimentacao.observacao
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
    </section>
  );
}