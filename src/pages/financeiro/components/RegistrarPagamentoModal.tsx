import { CreditCard, LoaderCircle } from "lucide-react";

import { type FormEvent, useState } from "react";

import { ModalBase } from "../../../components/ModalBase";
import { financeiroService } from "../../../services/financeiroService";

import type { ContaReceber } from "../../../types";

interface RegistrarPagamentoModalProps {
  aberto: boolean;
  conta: ContaReceber | null;
  onClose: () => void;
  onPagamentoRegistrado: (conta: ContaReceber) => void;
}

export function RegistrarPagamentoModal({
  aberto,
  conta,
  onClose,
  onPagamentoRegistrado,
}: RegistrarPagamentoModalProps) {
  const [valorPago, setValorPago] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [previousProps, setPreviousProps] = useState({
    aberto: false,
    conta: null as ContaReceber | null,
  });

  if (
    previousProps.aberto !== aberto ||
    (aberto && previousProps.conta !== conta)
  ) {
    setPreviousProps({ aberto, conta });

    if (aberto && conta) {
      setValorPago(String((conta.saldoDevedor || 0).toFixed(2)).replace(".", ","));
      setErro(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!conta) {
      return;
    }

    const valorNumerico = Number(String(valorPago).replace(".", "").replace(",", "."));

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErro("Informe um valor de pagamento válido.");
      return;
    }

    if (valorNumerico > conta.saldoDevedor) {
      setErro("O valor informado não pode ser maior que o saldo devedor atual.");
      return;
    }

    try {
      setLoading(true);
      setErro(null);

      const atualizada = await financeiroService.registrarPagamentoContaReceber(conta.id, {
        valorPago: valorNumerico,
      });

      onPagamentoRegistrado(atualizada);
      onClose();
    } catch (error) {
      console.error("Erro ao registrar pagamento:", error);
      setErro(error instanceof Error && error.message ? error.message : "Não foi possível registrar o pagamento.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
      bloqueado={loading}
      largura="sm"
      titulo="Registrar pagamento"
      descricao="Informe o valor recebido para reduzir o saldo da conta." 
      icon={CreditCard}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-pagamento-conta-receber"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && <LoaderCircle size={17} className="animate-spin" />}
            {loading ? "Registrando..." : "Confirmar pagamento"}
          </button>
        </>
      }
    >
      <form id="form-pagamento-conta-receber" onSubmit={handleSubmit} className="space-y-5">
        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
            {erro}
          </div>
        )}

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-sm text-[var(--text-muted)]">Conta</p>
          <p className="mt-1 font-semibold text-[var(--text-strong)]">{conta?.descricao ?? "-"}</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Saldo atual: <span className="font-semibold text-[var(--text-strong)]">R$ {conta ? conta.saldoDevedor.toFixed(2).replace(".", ",") : "0,00"}</span>
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Valor pago</label>
          <input
            type="text"
            inputMode="decimal"
            value={valorPago}
            onChange={(event) => setValorPago(event.target.value)}
            placeholder="R$ 0,00"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
          />
        </div>
      </form>
    </ModalBase>
  );
}
