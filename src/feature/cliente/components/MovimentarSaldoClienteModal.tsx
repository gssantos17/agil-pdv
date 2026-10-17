import {
  ArrowDownCircle,
  ArrowUpCircle,
  LoaderCircle,
  WalletCards,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import axios from "axios";

import {
  CurrencyInput,
} from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";
import { ModalBase } from "../../../components/ModalBase";
import { useClienteStore } from "../store/cliente-store";

import {
  TipoMovimentacaoSaldo,
} from "../../../types";

import type { Cliente } from "../../../types";

interface MovimentarSaldoClienteModalProps {
  aberto: boolean;
  cliente: Cliente | null;
  onClose: () => void;
  onMovimentado: (cliente: Cliente) => void;
}

export function MovimentarSaldoClienteModal({
  aberto,
  cliente,
  onClose,
  onMovimentado,
}: MovimentarSaldoClienteModalProps) {
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<TipoMovimentacaoSaldo>(TipoMovimentacaoSaldo.Debito);
  const [observacao, setObservacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmarMovimentacao, setConfirmarMovimentacao] = useState(false);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    resetarEstado();
  }, [aberto]);

  function handleClose() {
    if (loading) {
      return;
    }

    setErro(null);
    setConfirmarMovimentacao(false);
    onClose();
  }

  function resetarEstado() {
    setErro(null);
    setConfirmarMovimentacao(false);
    setValor("");
    setTipo(TipoMovimentacaoSaldo.Debito);
    setObservacao("");
  }

  function validarValor() {
    const valorNumerico = converterMoedaParaNumero(valor);

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErro("Informe um valor válido para a movimentação.");
      return null;
    }

    return valorNumerico;
  }

  async function confirmarMovimentacaoCliente() {
    if (!cliente) {
      return;
    }

    const valorNumerico = validarValor();

    if (valorNumerico === null) {
      return;
    }

    setErro(null);
    setLoading(true);

    try {
      const movimentar = useClienteStore.getState().movimentar;

      const clienteAtualizado = await movimentar(cliente.id, {
        valor: valorNumerico,
        tipo,
        observacao: observacao.trim() || null,
      });

      resetarEstado();
      onMovimentado(clienteAtualizado);
      onClose();
    } catch (error) {
      console.error("Erro ao movimentar saldo do cliente:", error);

      let mensagem = "Não foi possível registrar a movimentação.";

      if (axios.isAxiosError(error)) {
        const resposta = error.response?.data;

        if (typeof resposta?.mensagem === "string" && resposta.mensagem.trim()) {
          mensagem = resposta.mensagem;
        } else if (typeof resposta === "string" && resposta.trim()) {
          mensagem = resposta;
        } else if (typeof error.message === "string" && error.message.trim()) {
          mensagem = error.message;
        }
      } else if (error instanceof Error && error.message) {
        mensagem = error.message;
      }

      setErro(mensagem);
      setConfirmarMovimentacao(false);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit() {
    const valorNumerico = validarValor();

    if (valorNumerico === null) {
      return;
    }

    setErro(null);
    setConfirmarMovimentacao(true);
  }

  if (!cliente) {
    return null;
  }

  if (confirmarMovimentacao) {
    const valorNumerico = converterMoedaParaNumero(valor);

    return (
      <ModalBase
        aberto={aberto}
        onClose={handleClose}
        bloqueado={loading}
        titulo="Confirmar movimentação"
        descricao="Confira os dados antes de registrar a operação."
        icon={tipo === TipoMovimentacaoSaldo.Debito ? ArrowDownCircle : ArrowUpCircle}
        largura="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setErro(null);
                setConfirmarMovimentacao(false);
              }}
              disabled={loading}
              className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Voltar
            </button>

            <button
              type="button"
              onClick={() => void confirmarMovimentacaoCliente()}
              disabled={loading}
              className={[
                "inline-flex min-w-48 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60",
                tipo === TipoMovimentacaoSaldo.Debito
                  ? "bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
                  : "bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500",
              ].join(" ")}
            >
              {loading && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              {loading ? "Registrando..." : "Confirmar movimentação"}
            </button>
          </>
        }
      >
              <div className="space-y-5">
          <section
            className={[
              "flex items-center gap-4 rounded-xl border p-4",
              tipo === TipoMovimentacaoSaldo.Debito
                ? "border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30"
                : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30",
            ].join(" ")}
          >
            <div
              className={[
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
                tipo === TipoMovimentacaoSaldo.Debito
                  ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
              ].join(" ")}
            >
              <WalletCards size={21} />
            </div>

            <div>
              <p
                className={[
                  "text-xs font-medium uppercase tracking-wide",
                  tipo === TipoMovimentacaoSaldo.Debito
                    ? "text-red-600 dark:text-red-400"
                    : "text-emerald-600 dark:text-emerald-400",
                ].join(" ")}
              >
                Tipo de movimento
              </p>

              <strong
                className={[
                  "mt-1 block text-base font-semibold",
                  tipo === TipoMovimentacaoSaldo.Debito
                    ? "text-red-800 dark:text-red-200"
                    : "text-emerald-800 dark:text-emerald-200",
                ].join(" ")}
              >
                {tipo === TipoMovimentacaoSaldo.Debito ? "Débito" : "Crédito"}
              </strong>
            </div>
          </section>

          <section className="overflow-hidden rounded-lg border border-[var(--border)]">
            <dl className="divide-y divide-[var(--border)]">
              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <dt className="text-sm text-[var(--text-muted)]">Cliente</dt>
                <dd className="text-sm font-semibold text-[var(--text-strong)]">{cliente.nome}</dd>
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <dt className="text-sm text-[var(--text-muted)]">Valor</dt>
                <dd
                  className={[
                    "text-lg font-semibold",
                    tipo === TipoMovimentacaoSaldo.Debito
                      ? "text-red-600 dark:text-red-400"
                      : "text-emerald-600 dark:text-emerald-400",
                  ].join(" ")}
                >
                  {tipo === TipoMovimentacaoSaldo.Debito ? "- " : "+ "}
                  {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valorNumerico)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <dt className="text-sm text-[var(--text-muted)]">Saldo atual</dt>
                <dd className="text-sm font-semibold text-[var(--text-strong)]">
                  {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cliente.saldoDevedor)}
                </dd>
              </div>
            </dl>
          </section>

              {observacao.trim() && (
                <section className="overflow-hidden rounded-lg border border-[var(--border)]">
                  <dl className="divide-y divide-[var(--border)]">
                    <div className="flex items-center gap-4 px-4 py-3.5">
                      <dt className="text-sm text-[var(--text-muted)]">Observação</dt>
                      <dd className="text-sm font-semibold text-[var(--text-strong)]">{observacao}</dd>
                    </div>
                  </dl>
                </section>
              )}

          <p className="text-xs leading-5 text-[var(--text-muted)]">
            Confirme a operação somente após revisar o valor e o tipo do movimento. Essa ação altera o saldo devedor do cliente.
          </p>
        </div>
      </ModalBase>
    );
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      titulo="Movimentar saldo"
      descricao={`Ajuste o saldo devedor de ${cliente.nome}.`}
      icon={WalletCards}
      largura="sm"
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
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex min-w-36 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading ? "Salvando..." : "Confirmar"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
            {erro}
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[var(--text-strong)]">
            Tipo de movimentação
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTipo(TipoMovimentacaoSaldo.Debito)}
              className={[
                "flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold transition",
                tipo === TipoMovimentacaoSaldo.Debito
                  ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                  : "border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-strong)] hover:bg-[var(--surface)]",
              ].join(" ")}
            >
              <ArrowDownCircle size={16} />
              Débito
            </button>

            <button
              type="button"
              onClick={() => setTipo(TipoMovimentacaoSaldo.Credito)}
              className={[
                "flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold transition",
                tipo === TipoMovimentacaoSaldo.Credito
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-strong)] hover:bg-[var(--surface)]",
              ].join(" ")}
            >
              <ArrowUpCircle size={16} />
              Crédito
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[var(--text-strong)]">
            Valor
          </label>

          <CurrencyInput
            value={valor}
            onChange={setValor}
            placeholder="0,00"
            aria-label="Valor da movimentação"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[var(--text-strong)]">
            Observação
            <span className="ml-1 font-normal text-[var(--text-muted)]">(opcional)</span>
          </label>

          <textarea
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Motivo ou observações da movimentação"
            rows={3}
            disabled={loading}
            className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
      </div>
    </ModalBase>
  );
}
