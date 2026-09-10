import { CreditCard, LoaderCircle } from "lucide-react";

import { type FormEvent, useEffect, useState } from "react";

import { useCaixaStore } from "../../../feature/caixa/store/caixa-store";
import { ModalBase } from "../../../components/ModalBase";
import { financeiroService } from "../../../services/financeiroService";

import type { ContaPagar } from "../../../types";

interface BaixarContaPagarModalProps {
  aberto: boolean;
  conta: ContaPagar | null;
  onClose: () => void;
  onBaixaRegistrada: (conta: ContaPagar) => void;
}

export function BaixarContaPagarModal({
  aberto,
  conta,
  onClose,
  onBaixaRegistrada,
}: BaixarContaPagarModalProps) {
  const caixaAtual = useCaixaStore((state) => state.caixaAtual);
  const [caixaId, setCaixaId] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setCaixaId(caixaAtual ? String(caixaAtual.id) : "");
    setErro(null);
  }, [aberto, caixaAtual]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!conta) {
      return;
    }

    try {
      setLoading(true);
      setErro(null);

      const atualizada = await financeiroService.baixarContaPagar(conta.id, {
        caixaId: caixaId ? Number(caixaId) : null,
      });

      onBaixaRegistrada(atualizada);
      onClose();
    } catch (error) {
      console.error("Erro ao baixar conta a pagar:", error);
      setErro(error instanceof Error && error.message ? error.message : "Não foi possível registrar a baixa.");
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
      titulo="Baixar conta"
      descricao="Confirme a quitação da obrigação e, se houver, associe o caixa utilizado."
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
            form="form-baixar-conta-pagar"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && <LoaderCircle size={17} className="animate-spin" />}
            {loading ? "Baixando..." : "Confirmar baixa"}
          </button>
        </>
      }
    >
      <form id="form-baixar-conta-pagar" onSubmit={handleSubmit} className="space-y-5">
        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
            {erro}
          </div>
        )}

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-sm text-[var(--text-muted)]">Fornecedor</p>
          <p className="mt-1 font-semibold text-[var(--text-strong)]">{conta?.nomeFornecedor ?? "-"}</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Valor: <span className="font-semibold text-[var(--text-strong)]">R$ {conta ? conta.valor.toFixed(2).replace(".", ",") : "0,00"}</span>
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Caixa</label>
          <input
            type="number"
            value={caixaId}
            onChange={(event) => setCaixaId(event.target.value)}
            placeholder={caixaAtual ? String(caixaAtual.id) : "Opcional"}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
          />
        </div>
      </form>
    </ModalBase>
  );
}
