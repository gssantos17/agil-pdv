import {
  ArrowLeftRight,
  CircleDollarSign,
  Clock3,
  LoaderCircle,
  LockKeyhole,
  LockOpen,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useState,
} from "react";

import { Link, useSearchParams } from "react-router-dom";

import { toast } from "sonner";

import {
  CurrencyInput,
} from "../components/CurrencyInput";
import { converterMoedaParaNumero } from "../utils/currency";

import { MovimentacoesCaixaCard } from "../feature/caixa/components/MovimentacoesCaixaCard";
import { MovimentarCaixaModal } from "../feature/caixa/components/MovimentarCaixaModal";

import { useCaixaStore } from "../feature/caixa/store/caixa-store";

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function CaixaPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const loading = useCaixaStore(
    (state) => state.loading
  );

  const buscarCaixaAberto = useCaixaStore(
    (state) => state.buscarCaixaAberto
  );

  const abrirCaixa = useCaixaStore(
    (state) => state.abrir
  );

  const [
    valorAbertura,
    setValorAbertura,
  ] = useState("");

  const [
    erro,
    setErro,
  ] = useState<string | null>(null);

  const [
    modalMovimentacaoAberto,
    setModalMovimentacaoAberto,
  ] = useState(false);

  const acao =
    searchParams.get("acao");
  const [
    gatilhoMovimentacaoAnterior,
    setGatilhoMovimentacaoAnterior,
  ] = useState<{
    acao: string | null;
    caixaAtual: typeof caixaAtual;
  } | null>(null);

  useEffect(() => {
    async function carregarCaixa() {
      try {
        await buscarCaixaAberto();
      } catch {
        toast.error(
          "Não foi possível consultar o caixa atual."
        );
      }
    }

    void carregarCaixa();
  }, [buscarCaixaAberto]);

  if (
    gatilhoMovimentacaoAnterior === null ||
    gatilhoMovimentacaoAnterior.acao !== acao ||
    gatilhoMovimentacaoAnterior.caixaAtual !== caixaAtual
  ) {
    setGatilhoMovimentacaoAnterior({
      acao,
      caixaAtual,
    });

    if (acao === "movimentar" && caixaAtual) {
      setModalMovimentacaoAberto(true);
    }
  }

  async function handleAbrirCaixa(
    event: FormEvent
  ) {
    event.preventDefault();

    const valor =
      converterMoedaParaNumero(
        valorAbertura
      );

    if (
      !Number.isFinite(valor) ||
      valor < 0
    ) {
      setErro(
        "Informe um valor de abertura válido."
      );

      return;
    }

    setErro(null);

    try {
      await abrirCaixa({
        valorAbertura: valor,
      });

      setValorAbertura("");

      toast.success(
        "Caixa aberto com sucesso."
      );
    } catch {
      toast.error(
        "Não foi possível abrir o caixa."
      );
    }
  }

  function handleAbrirMovimentacao() {
    if (!caixaAtual) {
      return;
    }

    setModalMovimentacaoAberto(true);
  }

  function handleFecharMovimentacao() {
    setModalMovimentacaoAberto(false);

    if (acao === "movimentar") {
      setSearchParams({});
    }
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Operação
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
            Caixa
          </h1>

          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Consulte e gerencie a operação atual.
          </p>
        </header>

        {loading && !caixaAtual && (
          <section className="flex min-h-64 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Consultando caixa...
            </div>
          </section>
        )}

        {!loading && caixaAtual && (
          <div className="space-y-5">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <CircleDollarSign size={23} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                        Caixa #{caixaAtual.id}
                      </h2>

                      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <span className="h-2 w-2 rounded-full bg-current" />
                        Aberto
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[var(--text-muted)]">
                      Operação disponível para vendas e movimentações.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={
                      handleAbrirMovimentacao
                    }
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                  >
                    <ArrowLeftRight size={17} />
                    Movimentar caixa
                  </button>

                  <Link
                    to="/caixa/fechamento"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                  >
                    <LockKeyhole size={17} />
                    Fechar caixa
                  </Link>
                </div>
              </div>

              <div className="mt-6 grid gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
                <div className="rounded-lg bg-[var(--surface-secondary)] px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    Operador
                  </p>

                  <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
                    Usuário #{caixaAtual.usuarioId}
                  </strong>
                </div>

                <div className="rounded-lg bg-[var(--surface-secondary)] px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    Abertura
                  </p>

                  <strong className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]">
                    <Clock3 size={15} />

                    {formatadorData.format(
                      new Date(
                        caixaAtual.dataAbertura
                      )
                    )}
                  </strong>
                </div>
              </div>
            </section>

            <MovimentacoesCaixaCard />
          </div>
        )}

        {!loading && !caixaAtual && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                <LockOpen size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                  {acao === "movimentar"
                    ? "Caixa fechado"
                    : "Abrir caixa"}
                </h2>

                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {acao === "movimentar"
                    ? "Para movimentar o caixa, primeiro é preciso abrir uma operação ativa."
                    : "Informe o valor disponível no caixa no início da operação."}
                </p>
              </div>
            </div>

            {acao === "movimentar" && (
              <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-300">
                O próximo passo da operação é abrir o caixa e voltar para a tela de movimentações.
              </div>
            )}

            <form
              onSubmit={handleAbrirCaixa}
              className="max-w-md space-y-5"
            >
              <div>
                <label
                  htmlFor="valorAbertura"
                  className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
                >
                  Valor de abertura
                </label>

                <CurrencyInput
                  id="valorAbertura"
                  name="valorAbertura"
                  value={valorAbertura}
                  onChange={(valor) => {
                    setValorAbertura(
                      valor
                    );

                    if (erro) {
                      setErro(null);
                    }
                  }}
                  placeholder="0,00"
                  autoComplete="off"
                  autoFocus
                  disabled={loading}
                />
              </div>

              {erro && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                >
                  {erro}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
              >
                {loading && (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                )}

                {loading
                  ? "Abrindo caixa..."
                  : "Abrir caixa"}
              </button>
            </form>
          </section>
        )}
      </div>

      <MovimentarCaixaModal
        aberto={
          modalMovimentacaoAberto
        }
        onClose={
          handleFecharMovimentacao
        }
      />
    </>
  );
}