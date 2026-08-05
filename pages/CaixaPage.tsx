import {
  CircleDollarSign,
  Clock3,
  LoaderCircle,
  LockOpen,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useState,
} from "react";

import { useCaixaStore } from "../feature/caixa/store/caixa-store";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function converterValorMonetario(valor: string): number {
  const valorNormalizado = valor
    .replace(/\./g, "")
    .replace(",", ".");

  return Number(valorNormalizado);
}

export function CaixaPage() {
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

  const [valorAbertura, setValorAbertura] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregarCaixa() {
      try {
        setErro(null);
        await buscarCaixaAberto();
      } catch {
        setErro(
          "Não foi possível consultar o caixa atual."
        );
      }
    }

    carregarCaixa();
  }, [buscarCaixaAberto]);

  async function handleAbrirCaixa(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const valor = converterValorMonetario(valorAbertura);

    if (!Number.isFinite(valor) || valor < 0) {
      setErro("Informe um valor de abertura válido.");
      return;
    }

    setErro(null);

    try {
      await abrirCaixa({
        valorAbertura: valor,
      });

      setValorAbertura("");
    } catch {
      setErro("Não foi possível abrir o caixa.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-sm font-medium text-[var(--text-muted)]">
          Operação
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
          Caixa
        </h1>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Consulte o caixa atual ou inicie uma nova abertura.
        </p>
      </header>

      {loading && !caixaAtual && (
        <section className="flex min-h-64 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)]">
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
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                  <CircleDollarSign size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                    Caixa #{caixaAtual.id}
                  </h2>

                  <span className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-[var(--success)]">
                    <span className="h-2 w-2 rounded-full bg-current" />
                    Aberto
                  </span>
                </div>
              </div>

              <div className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-[var(--text-muted)]">
                    Operador
                  </p>

                  <strong className="mt-1 block font-semibold text-[var(--text-strong)]">
                    Usuário #{caixaAtual.usuarioId}
                  </strong>
                </div>

                <div>
                  <p className="text-[var(--text-muted)]">
                    Data de abertura
                  </p>

                  <strong className="mt-1 inline-flex items-center gap-2 font-semibold text-[var(--text-strong)]">
                    <Clock3 size={16} />

                    {formatadorData.format(
                      new Date(caixaAtual.dataAbertura)
                    )}
                  </strong>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-[var(--surface-secondary)] px-5 py-4 sm:min-w-56 sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Valor de abertura
              </p>

              <strong className="mt-1 block text-2xl font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  caixaAtual.valorAbertura
                )}
              </strong>
            </div>
          </div>
        </section>
      )}

      {!loading && !caixaAtual && (
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
              <LockOpen size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                Abrir caixa
              </h2>

              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Informe o valor disponível no caixa no início da operação.
              </p>
            </div>
          </div>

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

              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[var(--text-muted)]">
                  R$
                </span>

                <input
                  id="valorAbertura"
                  name="valorAbertura"
                  type="text"
                  inputMode="decimal"
                  value={valorAbertura}
                  onChange={(event) =>
                    setValorAbertura(event.target.value)
                  }
                  placeholder="0,00"
                  autoFocus
                  disabled={loading}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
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

      {erro && caixaAtual && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
        >
          {erro}
        </div>
      )}
    </div>
  );
}