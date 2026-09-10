import { CalendarClock, CircleDollarSign, FileText } from "lucide-react";

import { useEffect, useState } from "react";

import { toast } from "sonner";

import { ModalBase } from "../../../components/ModalBase";
import { financeiroService } from "../../../services/financeiroService";
import { TipoEventoFinanceiro, type ContaPagar, type ContaReceber, type MovimentacaoFinanceira } from "../../../types";

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);

const formatarDataHora = (valor: string | null | undefined) => {
  if (!valor) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(valor));
};

const obterTipoEventoTexto = (tipo: number) => {
  switch (tipo) {
    case TipoEventoFinanceiro.Criada:
      return "Criação";
    case TipoEventoFinanceiro.Pagamento:
      return "Pagamento";
    case TipoEventoFinanceiro.Baixa:
      return "Baixa";
    case TipoEventoFinanceiro.Cancelada:
      return "Cancelamento";
    case TipoEventoFinanceiro.Ajuste:
      return "Ajuste";
    case TipoEventoFinanceiro.Reabertura:
      return "Reabertura";
    default:
      return "Movimentação";
  }
};

const obterStatusTexto = (status?: number | null, tipo: TipoContaHistorico = "receber") => {
  if (status == null) {
    return "-";
  }

  if (tipo === "pagar") {
    switch (status) {
      case 1:
        return "Pendente";
      case 2:
        return "Quitado";
      default:
        return "Desconhecido";
    }
  }

  switch (status) {
    case 1:
      return "Pendente";
    case 2:
      return "Parcial";
    case 3:
      return "Quitado";
    case 4:
      return "Cancelada";
    default:
      return "Desconhecido";
  }
};

type TipoContaHistorico = "receber" | "pagar";

interface HistoricoContaModalProps {
  aberto: boolean;
  conta: ContaReceber | ContaPagar | null;
  tipo: TipoContaHistorico;
  onClose: () => void;
}

export function HistoricoContaModal({ aberto, conta, tipo, onClose }: HistoricoContaModalProps) {
  const [historico, setHistorico] = useState<MovimentacaoFinanceira[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!aberto || !conta) {
      return;
    }

    const contaAtual = conta;

    async function carregarHistorico() {
      try {
        setLoading(true);

        const registros =
          tipo === "receber"
            ? await financeiroService.listarHistoricoContaReceber(contaAtual.id)
            : await financeiroService.listarHistoricoContaPagar(contaAtual.id);

        setHistorico(registros);
      } catch (error) {
        console.error("Erro ao carregar histórico da conta:", error);
        toast.error("Não foi possível carregar o histórico desta conta.");
        setHistorico([]);
      } finally {
        setLoading(false);
      }
    }

    void carregarHistorico();
  }, [aberto, conta, tipo]);

  if (!conta) {
    return null;
  }

  const nomeTitular =
    "nomeCliente" in conta && conta.nomeCliente
      ? conta.nomeCliente
      : "nomeFornecedor" in conta
        ? conta.nomeFornecedor ?? null
        : null;
  const valorConta = "valorTotal" in conta ? conta.valorTotal : conta.valor;
  const descricaoConta = conta.descricao;

  return (
    <ModalBase
      aberto={aberto}
      onClose={onClose}
      titulo="Histórico da conta"
      descricao={
        nomeTitular
          ? `${descricaoConta} • ${nomeTitular}`
          : descricaoConta
      }
      largura="xl"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                {tipo === "receber" ? "Conta a receber" : "Conta a pagar"}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--text-strong)]">{descricaoConta}</h3>
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-right">
              <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">Valor</p>
              <p className="mt-1 text-base font-semibold text-[var(--text-strong)]">{formatarMoeda(valorConta)}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--text-muted)]">
            Carregando histórico...
          </div>
        ) : historico.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--text-muted)]">
            Nenhuma movimentação registrada para esta conta.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[var(--border)]">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    <th className="px-4 py-3 font-medium">Data/Hora</th>
                    <th className="px-4 py-3 font-medium">Evento</th>
                    <th className="px-4 py-3 font-medium">Valor</th>
                    <th className="px-4 py-3 font-medium">Saldo</th>
                    <th className="px-4 py-3 font-medium">Observação</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((movimento) => (
                    <tr key={movimento.id} className="border-t border-[var(--border)] align-top">
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        <div className="flex items-center gap-2">
                          <CalendarClock size={14} />
                          <span>{formatarDataHora(movimento.dataHora)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <FileText size={14} className="text-[var(--text-muted)]" />
                          <span className="font-medium text-[var(--text-strong)]">
                            {obterTipoEventoTexto(movimento.tipoEvento)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <CircleDollarSign size={14} className="text-[var(--text-muted)]" />
                          <span
                            className={
                              movimento.valor >= 0
                                ? "font-semibold text-emerald-600 dark:text-emerald-400"
                                : "font-semibold text-red-600 dark:text-red-400"
                            }
                          >
                            {formatarMoeda(movimento.valor)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--text)]">
                        <div className="space-y-1">
                          <div>
                            <span className="mr-1 text-[var(--text-muted)]">Antes:</span>
                            {movimento.saldoAnterior != null ? formatarMoeda(movimento.saldoAnterior) : "-"}
                          </div>
                          <div>
                            <span className="mr-1 text-[var(--text-muted)]">Depois:</span>
                            {movimento.saldoPosterior != null ? formatarMoeda(movimento.saldoPosterior) : "-"}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        <div className="space-y-1">
                          <div>{movimento.observacao || "-"}</div>
                          {movimento.statusAnterior != null || movimento.statusPosterior != null ? (
                            <div className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                              {obterStatusTexto(movimento.statusAnterior, tipo)} → {obterStatusTexto(movimento.statusPosterior, tipo)}
                            </div>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface)]"
          >
            Fechar
          </button>
        </div>
      </div>
    </ModalBase>
  );
}
