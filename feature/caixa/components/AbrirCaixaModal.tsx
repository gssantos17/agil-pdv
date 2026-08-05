import {
  CircleDollarSign,
  LoaderCircle,
  X,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { useCaixaStore } from "../store/caixa-store";

interface AbrirCaixaModalProps {
  aberto: boolean;
  onClose: () => void;
}

function converterValorMonetario(valor: string): number {
  const valorNormalizado = valor
    .trim()
    .replace(/\./g, "")
    .replace(",", ".");

  return Number(valorNormalizado);
}

export function AbrirCaixaModal({
  aberto,
  onClose,
}: AbrirCaixaModalProps) {
  const abrirCaixa = useCaixaStore(
    (state) => state.abrir
  );

  const loading = useCaixaStore(
    (state) => state.loading
  );

  const inputRef = useRef<HTMLInputElement>(null);

  const [valorAbertura, setValorAbertura] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setErro(null);

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [aberto, loading, onClose]);

  function handleClose() {
    if (loading) {
      return;
    }

    setValorAbertura("");
    setErro(null);
    onClose();
  }

  async function handleSubmit(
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
      onClose();
    } catch {
      setErro("Não foi possível abrir o caixa.");
    }
  }

  if (!aberto) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="abrir-caixa-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
    >
      <button
        type="button"
        aria-label="Fechar modal"
        onClick={handleClose}
        disabled={loading}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px]"
      />

      <section className="relative z-10 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
              <CircleDollarSign size={22} />
            </div>

            <div>
              <h2
                id="abrir-caixa-titulo"
                className="text-lg font-semibold text-[var(--text-strong)]"
              >
                Abrir caixa
              </h2>

              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Informe o valor disponível no início da operação.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Fechar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <X size={19} />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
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
                ref={inputRef}
                id="valorAbertura"
                name="valorAbertura"
                type="text"
                inputMode="decimal"
                value={valorAbertura}
                onChange={(event) =>
                  setValorAbertura(event.target.value)
                }
                placeholder="0,00"
                autoComplete="off"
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

          <footer className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-w-32 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              {loading && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              {loading
                ? "Abrindo..."
                : "Abrir caixa"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}