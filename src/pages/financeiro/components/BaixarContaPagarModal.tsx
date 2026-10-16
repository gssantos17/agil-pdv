import { CreditCard, LoaderCircle } from "lucide-react";

import { type FormEvent, useState } from "react";

import { useCaixaStore } from "../../../feature/caixa/store/caixa-store";
import { ModalBase } from "../../../components/ModalBase";
import { financeiroService } from "../../../services/financeiroService";

import { OrigemPagamento, type ContaPagar } from "../../../types";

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
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const exigeCaixaAberto =
    conta?.origemPagamento === OrigemPagamento.Caixa;

  function handleClose() {
    if (loading) {
      return;
    }

    setErro(null);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!conta) {
      return;
    }

    if (exigeCaixaAberto && !caixaAtual) {
      setErro(
        "Abra um caixa antes de baixar uma conta com pagamento originado do caixa."
      );
      return;
    }

    try {
      setLoading(true);
      setErro(null);

      const atualizada = await financeiroService.baixarContaPagar(conta.id, {
        caixaId: exigeCaixaAberto ? caixaAtual?.id ?? null : null,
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
      onClose={handleClose}
      bloqueado={loading}
      largura="sm"
      titulo="Baixar conta"
      descricao="Confirme a quitação da obrigação e, se houver, associe o caixa utilizado."
      icon={CreditCard}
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
          {conta?.origemPagamento != null && (
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Origem do pagamento:{" "}
              <span className="font-medium text-[var(--text-strong)]">
                {conta.origemPagamento === OrigemPagamento.Caixa
                  ? "Caixa"
                  : conta.origemPagamento === OrigemPagamento.Banco
                    ? "Banco"
                    : "Não identificada"}
              </span>
            </p>
          )}
        </div>

        {exigeCaixaAberto && (
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">
              Caixa aberto
            </label>
            {caixaAtual ? (
              <input
                type="text"
                value={`Caixa #${caixaAtual.id}`}
                readOnly
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)]"
              />
            ) : (
              <p
                role="alert"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300"
              >
                Abra um caixa para registrar a baixa desta conta.
              </p>
            )}
          </div>
        )}
      </form>
    </ModalBase>
  );
}
