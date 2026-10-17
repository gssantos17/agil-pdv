import {
  BadgePercent,
  LoaderCircle,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CurrencyInput,
} from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";

import { ModalBase } from "../../../components/ModalBase";

import {
  deCentavos,
  paraCentavos,
} from "../../../domain/pdv/calculators";

import { usePdvStore } from "../store/pdv-store";

interface AplicarDescontoModalProps {
  aberto: boolean;
  onClose: () => void;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarValorParaInput(valor: number): string {
  if (!Number.isFinite(valor) || valor <= 0) {
    return "";
  }

  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor);
}

export function AplicarDescontoModal({
  aberto,
  onClose,
}: AplicarDescontoModalProps) {
  const descontoAtual = usePdvStore(
    (state) => state.desconto
  );

  const obterSubtotal = usePdvStore(
    (state) => state.obterSubtotal
  );

  const definirDesconto = usePdvStore(
    (state) => state.definirDesconto
  );

  const inputRef = useRef<HTMLInputElement>(null);

  const [valorDesconto, setValorDesconto] =
    useState("");

  const [erro, setErro] = useState<string | null>(
    null
  );

  const [salvando, setSalvando] = useState(false);

  const subtotal = obterSubtotal();

  const [previousProps, setPreviousProps] = useState({
    aberto: false,
    descontoAtual,
  });

  if (
    previousProps.aberto !== aberto ||
    (aberto && previousProps.descontoAtual !== descontoAtual)
  ) {
    setPreviousProps({ aberto, descontoAtual });

    if (aberto) {
      setErro(null);
      setValorDesconto(formatarValorParaInput(descontoAtual));
    }
  }

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto, descontoAtual]);

  function handleClose() {
    if (salvando) {
      return;
    }

    setErro(null);
    onClose();
  }

  function handleRemoverDesconto() {
    if (salvando) {
      return;
    }

    definirDesconto(0);
    setValorDesconto("");
    setErro(null);
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const desconto =
      converterMoedaParaNumero(valorDesconto);

    if (!Number.isFinite(desconto) || desconto < 0) {
      setErro("Informe um desconto válido.");
      return;
    }

    if (subtotal <= 0) {
      setErro(
        "Adicione produtos antes de aplicar um desconto."
      );
      return;
    }

    if (desconto > subtotal) {
      setErro(
        "O desconto não pode ser maior que o subtotal."
      );
      return;
    }

    setErro(null);
    setSalvando(true);

    try {
      definirDesconto(desconto);
      onClose();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível aplicar o desconto."
      );
    } finally {
      setSalvando(false);
    }
  }

  const descontoInformado =
    converterMoedaParaNumero(valorDesconto);

  const totalComDesconto = deCentavos(
    Math.max(
      paraCentavos(subtotal) -
        paraCentavos(descontoInformado),
      0
    )
  );

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={salvando}
      largura="md"
      titulo="Aplicar desconto"
      descricao="Informe o valor que será abatido da venda."
      icon={BadgePercent}
      footer={
        <>
          {descontoAtual > 0 && (
            <button
              type="button"
              onClick={handleRemoverDesconto}
              disabled={salvando}
              className="mr-auto rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              Remover desconto
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            disabled={salvando}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-aplicar-desconto"
            disabled={salvando || subtotal <= 0}
            className="inline-flex min-w-36 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {salvando && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {salvando
              ? "Aplicando..."
              : "Aplicar desconto"}
          </button>
        </>
      }
    >
      <form
        id="form-aplicar-desconto"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Subtotal
            </p>

            <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(subtotal)}
            </strong>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Total após desconto
            </p>

            <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                totalComDesconto
              )}
            </strong>
          </div>
        </div>

        <div>
          <label
            htmlFor="valorDesconto"
            className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
          >
            Valor do desconto
          </label>

          <CurrencyInput
            ref={inputRef}
            id="valorDesconto"
            name="valorDesconto"
            value={valorDesconto}
            onChange={setValorDesconto}
            placeholder="0,00"
            autoComplete="off"
            disabled={salvando}
          />

          <p className="mt-2 text-xs text-[var(--text-muted)]">
            O desconto máximo permitido é{" "}
            {formatadorMoeda.format(subtotal)}.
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