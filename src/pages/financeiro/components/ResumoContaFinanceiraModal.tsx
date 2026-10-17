import { CalendarDays, CircleDollarSign, FileText } from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";
import { StatusContaPagar, StatusContaReceber, type ContaPagar, type ContaReceber } from "../../../types";
import { formatarData, formatarMoeda, obterDiasEmAtraso } from "../formatadores";

type PropsPagar = {
  aberto: boolean;
  tipo: "pagar";
  conta: ContaPagar | null;
  onClose: () => void;
  onHistorico: (conta: ContaPagar) => void;
  onAcao: (conta: ContaPagar) => void;
};

type PropsReceber = {
  aberto: boolean;
  tipo: "receber";
  conta: ContaReceber | null;
  onClose: () => void;
  onHistorico: (conta: ContaReceber) => void;
  onAcao: (conta: ContaReceber) => void;
};

type ResumoContaFinanceiraModalProps = PropsPagar | PropsReceber;

export function ResumoContaFinanceiraModal(props: ResumoContaFinanceiraModalProps) {
  const { aberto, conta, onClose } = props;

  if (!conta) return null;

  const receber = props.tipo === "receber";
  const nome = receber
    ? (conta as ContaReceber).nomeCliente ?? "Cliente"
    : (conta as ContaPagar).nomeFornecedor ?? "Fornecedor";
  const valorTotal = receber ? (conta as ContaReceber).valorTotal : (conta as ContaPagar).valor;
  const valorPago = receber ? (conta as ContaReceber).valorPago : null;
  const saldo = receber ? Math.max(0, (conta as ContaReceber).saldoDevedor) : null;
  const diasAtraso = obterDiasEmAtraso(conta.dataVencimento);
  const emAberto = receber
    ? (conta as ContaReceber).status === StatusContaReceber.Pendente || (conta as ContaReceber).status === StatusContaReceber.Parcial
    : (conta as ContaPagar).status === StatusContaPagar.Pendente;
  const status = receber
    ? (() => {
        switch ((conta as ContaReceber).status) {
          case StatusContaReceber.Pendente: return "Pendente";
          case StatusContaReceber.Parcial: return "Parcial";
          case StatusContaReceber.Quitado: return "Quitado";
          case StatusContaReceber.Cancelada: return "Cancelada";
          default: return "Desconhecido";
        }
      })()
    : (conta as ContaPagar).status === StatusContaPagar.Quitado ? "Quitado" : "Pendente";
  const statusClass = status === "Quitado"
    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
    : status === "Cancelada"
      ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
      : emAberto && diasAtraso > 0
        ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
        : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300";

  function abrirHistorico() {
    if (props.tipo === "pagar") props.onHistorico(conta as ContaPagar);
    else props.onHistorico(conta as ContaReceber);
  }

  function executarAcao() {
    if (props.tipo === "pagar") props.onAcao(conta as ContaPagar);
    else props.onAcao(conta as ContaReceber);
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={onClose}
      largura="md"
      titulo={receber ? "Resumo da conta a receber" : "Resumo da conta a pagar"}
      descricao={`Conta #${conta.id} · ${nome}`}
      icon={CircleDollarSign}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] hover:bg-[var(--surface-secondary)]">Fechar</button>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={abrirHistorico} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] hover:bg-[var(--surface-secondary)]">Ver histórico</button>
            {emAberto && <button type="button" onClick={executarAcao} className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900">{receber ? "Registrar pagamento" : "Dar baixa"}</button>}
          </div>
        </div>
      }
    >
      <div className="space-y-5 px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-[var(--text-strong)]">{nome}</p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{receber ? "Cliente" : "Fornecedor"}</p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>{emAberto && diasAtraso > 0 ? "Vencida" : status}</span>
        </div>

        <div className={`grid gap-3 ${receber ? "sm:grid-cols-3" : "sm:grid-cols-1"}`}>
          <div className="rounded-lg bg-[var(--surface-secondary)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Valor total</p>
            <p className="mt-1 text-lg font-semibold text-[var(--text-strong)]">{formatarMoeda(valorTotal)}</p>
          </div>
          {receber && <>
            <div className="rounded-lg bg-[var(--surface-secondary)] p-4"><p className="text-xs text-[var(--text-muted)]">Recebido</p><p className="mt-1 text-lg font-semibold text-[var(--text-strong)]">{formatarMoeda(valorPago ?? 0)}</p></div>
            <div className="rounded-lg bg-[var(--surface-secondary)] p-4"><p className="text-xs text-[var(--text-muted)]">Saldo em aberto</p><p className="mt-1 text-lg font-semibold text-[var(--text-strong)]">{formatarMoeda(saldo ?? 0)}</p></div>
          </>}
        </div>

        <section className="space-y-3 rounded-lg border border-[var(--border)] p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]"><FileText size={16} />Detalhes</h3>
          <p className="break-words text-sm text-[var(--text)]">{conta.descricao}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2 text-[var(--text-muted)]"><CalendarDays size={16} />Vencimento</span>
            <span className={emAberto && diasAtraso > 0 ? "font-semibold text-red-600 dark:text-red-400" : "font-medium text-[var(--text-strong)]"}>
              {formatarData(conta.dataVencimento)}{emAberto && diasAtraso > 0 ? ` · ${diasAtraso} dias em atraso` : ""}
            </span>
          </div>
          {receber && (conta as ContaReceber).vendaId != null && <div className="flex justify-between gap-2 text-sm"><span className="text-[var(--text-muted)]">Venda vinculada</span><span className="font-medium text-[var(--text-strong)]">#{(conta as ContaReceber).vendaId}</span></div>}
          <div className="flex justify-between gap-2 text-sm"><span className="text-[var(--text-muted)]">Criada em</span><span className="font-medium text-[var(--text-strong)]">{formatarData(conta.criadoEm)}</span></div>
        </section>
      </div>
    </ModalBase>
  );
}
