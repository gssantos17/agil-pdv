import {
  CircleDollarSign,
  LoaderCircle,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { toast } from "sonner";

import {
  CurrencyInput,
} from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";

import { ModalBase } from "../../../components/ModalBase";

import { useCaixaStore } from "../store/caixa-store";

interface AbrirCaixaModalProps {
  aberto: boolean;
  onClose: () => void;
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

  const [valorAbertura, setValorAbertura] =
    useState("");

  const [erro, setErro] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => window.clearTimeout(timeout);
  }, [aberto]);

  function handleClose() {
    if (loading) {
      return;
    }

    setValorAbertura("");
    setErro(null);
    onClose();
  }

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    const valor =
      converterMoedaParaNumero(valorAbertura);

    if (!Number.isFinite(valor) || valor < 0) {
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
      onClose();

      toast.success("Caixa aberto com sucesso.");
    } catch {
      toast.error(
        "Não foi possível abrir o caixa."
      );
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="md"
      titulo="Abrir caixa"
      descricao="Informe o valor disponível no início da operação."
      icon={CircleDollarSign}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-abrir-caixa"
            disabled={loading}
            className="inline-flex min-w-32 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900"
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
        </>
      }
    >
      <form
        id="form-abrir-caixa"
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

          <CurrencyInput
            ref={inputRef}
            id="valorAbertura"
            name="valorAbertura"
            value={valorAbertura}
            onChange={setValorAbertura}
            placeholder="0,00"
            autoComplete="off"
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
      </form>
    </ModalBase>
  );
}