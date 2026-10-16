import {
  PencilLine,
  TrendingUp,
  UserRound,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";

import type { Cliente } from "../../../types";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarCpfCnpj(valor?: string | null) {
  if (!valor) {
    return "Sem documento";
  }

  const apenasDigitos = valor.replace(/\D/g, "");

  if (apenasDigitos.length === 11) {
    return apenasDigitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }

  if (apenasDigitos.length === 14) {
    return apenasDigitos.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  }

  return valor;
}

function formatarTelefone(valor?: string | null) {
  if (!valor) {
    return "—";
  }

  const apenasDigitos = valor.replace(/\D/g, "");

  if (apenasDigitos.length === 10) {
    return apenasDigitos.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }

  if (apenasDigitos.length === 11) {
    return apenasDigitos.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }

  return valor;
}

interface ResumoClienteModalProps {
  aberto: boolean;
  cliente: Cliente | null;
  onClose: () => void;
  onEditar: () => void;
  onMovimentarSaldo: () => void;
  onVerMovimentacoes?: () => void;
  ehAdministrador: boolean;
}

export function ResumoClienteModal({
  aberto,
  cliente,
  onClose,
  onEditar,
  onMovimentarSaldo,
  onVerMovimentacoes,
  ehAdministrador,
}: ResumoClienteModalProps) {
  if (!cliente) {
    return null;
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={onClose}
      titulo="Resumo do cliente"
      descricao={cliente.nome}
      icon={UserRound}
      largura="md"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface)]"
          >
            Fechar
          </button>

          {ehAdministrador && onVerMovimentacoes && (
            <button
              type="button"
              onClick={onVerMovimentacoes}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface)]"
            >
              Movimentações
            </button>
          )}

          {ehAdministrador && (
            <>
              <button
                type="button"
                onClick={onMovimentarSaldo}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
              >
                <TrendingUp size={16} />
                Movimentar
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditar();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
              >
                <PencilLine size={16} />
                Editar
              </button>
            </>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
            Cliente
          </p>
          <h3 className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
            {cliente.nome}
          </h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {cliente.apelido ? `Apelido: ${cliente.apelido}` : "Sem apelido cadastrado"}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
              Telefone
            </p>
            <p className="mt-2 font-medium text-[var(--text-strong)]">
              {formatarTelefone(cliente.telefone)}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
              Documento
            </p>
            <p className="mt-2 font-medium text-[var(--text-strong)]">
              {formatarCpfCnpj(cliente.cpfCnpj)}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
              Limite de crédito
            </p>
            <p className="mt-2 font-medium text-[var(--text-strong)]">
              {formatadorMoeda.format(cliente.limiteCredito)}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
              Saldo devedor
            </p>
            <p
              className={`mt-2 font-medium ${
                cliente.saldoDevedor > 0
                  ? "text-red-600 dark:text-red-300"
                  : "text-emerald-600 dark:text-emerald-300"
              }`}
            >
              {formatadorMoeda.format(cliente.saldoDevedor)}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] p-3 sm:col-span-2">
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
              Saldo disponível
            </p>
            <p className="mt-2 font-medium text-emerald-600 dark:text-emerald-300">
              {formatadorMoeda.format(cliente.saldoDisponivel)}
            </p>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}
