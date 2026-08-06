import {
  AlertTriangle,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CurrencyInput,
  converterMoedaParaNumero,
} from "../../../components/CurrencyInput";

import { ModalBase } from "../../../components/ModalBase";

import { useCaixaStore } from "../store/caixa-store";

interface FecharCaixaModalProps {
  aberto: boolean;
  onClose: () => void;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function FecharCaixaModal({
  aberto,
  onClose,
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

  const inputRef = useRef<HTMLInputElement>(null);

  const [valorFechamento, setValorFechamento] =
    useState("");

  const [erro, setErro] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setErro(null);

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  function handleClose() {
    if (loading) {
      return;
    }

    setValorFechamento("");
    setErro(null);
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!caixaAtual) {
      setErro("Não existe um caixa aberto.");
      return;
    }

    const valor = converterMoedaParaNumero(
      valorFechamento
    );

    if (!Number.isFinite(valor) || valor < 0) {
      setErro(
        "Informe um valor de fechamento válido."
      );

      return;
    }

    setErro(null);

    try {
      await fecharCaixa({
        valorFechamentoInformado: valor,
      });

      setValorFechamento("");
      onClose();
    } catch {
      setErro(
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
      titulo="Fechar caixa"
      descricao="Informe o valor contado no caixa."
      icon={LockKeyhole}
      footer={
        <>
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
            form="form-fechar-caixa"
            disabled={loading}
            className="inline-flex min-w-36 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading
              ? "Fechando..."
              : "Fechar caixa"}
          </button>
        </>
      }
    >
      <form
        id="form-fechar-caixa"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Caixa
              </p>

              <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
                Caixa #{caixaAtual.id}
              </strong>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Valor de abertura
              </p>

              <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  caixaAtual.valorAbertura
                )}
              </strong>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="valorFechamento"
            className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
          >
            Valor contado
          </label>

          <CurrencyInput
            ref={inputRef}
            id="valorFechamento"
            name="valorFechamento"
            value={valorFechamento}
            onChange={setValorFechamento}
            placeholder="0,00"
            autoComplete="off"
            disabled={loading}
          />
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <p>
            Após o fechamento, novas vendas não poderão
            ser registradas até que outro caixa seja aberto.
          </p>
        </div>

        {erro && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            {erro}
          </div>
        )}
      </form>
    </ModalBase>
  );
}