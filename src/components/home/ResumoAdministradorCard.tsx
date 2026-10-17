import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  CircleDollarSign,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";

import { relatorioService } from "../../services/relatorioService";
import type {
  RelatorioContasFinanceiras,
  RelatorioVendas,
} from "../../types";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

interface IndicadorProps {
  titulo: string;
  valor: string;
  detalhe: string;
  icon: typeof CircleDollarSign;
}

function Indicador({
  titulo,
  valor,
  detalhe,
  icon: Icon,
}: IndicadorProps) {
  return (
    <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            {titulo}
          </p>
          <p className="mt-2 truncate text-xl font-semibold text-[var(--text-strong)]">
            {valor}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {detalhe}
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
          <Icon size={19} />
        </span>
      </div>
    </article>
  );
}

function obterPeriodoAtual(): { inicio: string; fim: string; descricao: string } {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const formatarData = (data: Date) => {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  };

  return {
    inicio: formatarData(inicio),
    fim: formatarData(hoje),
    descricao: new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(hoje),
  };
}

function GraficoVendas({ relatorio }: { relatorio: RelatorioVendas }) {
  const maiorFaturamento = Math.max(
    ...relatorio.vendasPorDia.map((dia) => dia.faturamento),
    0
  );
  const vendasPorDia = [...relatorio.vendasPorDia].sort((a, b) =>
    a.data.localeCompare(b.data)
  );

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-[var(--text-muted)]" />
          <h3 className="text-sm font-semibold text-[var(--text-strong)]">
            Faturamento diário
          </h3>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Data, quantidade de vendas e valor faturado
        </p>
      </div>

      {vendasPorDia.length === 0 ? (
        <p className="mt-5 text-sm text-[var(--text-muted)]">
          Ainda não há vendas neste período.
        </p>
      ) : (
        <div className="mt-4 max-h-72 overflow-auto rounded-lg border border-[var(--border)]">
          <table className="w-full min-w-[24rem] border-collapse text-left text-xs">
            <caption className="sr-only">
              Faturamento e quantidade de vendas por data
            </caption>
            <thead className="sticky top-0 z-10 bg-[var(--surface-secondary)] text-[var(--text-muted)]">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Data
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Vendas
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Faturamento
                </th>
              </tr>
            </thead>
            <tbody>
              {vendasPorDia.map((dia) => {
                const data = new Date(`${dia.data.slice(0, 10)}T12:00:00`);
                const larguraBarra =
                  maiorFaturamento > 0
                    ? (dia.faturamento / maiorFaturamento) * 100
                    : 0;

                return (
                  <tr
                    key={dia.data}
                    className="border-t border-[var(--border)]"
                  >
                    <th
                      scope="row"
                      className="whitespace-nowrap px-3 py-2 font-medium text-[var(--text-strong)]"
                    >
                      {formatadorData.format(data)}
                    </th>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-[var(--text-muted)]">
                      {dia.quantidadeVendas}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="whitespace-nowrap font-semibold tabular-nums text-[var(--text-strong)]">
                          {formatadorMoeda.format(dia.faturamento)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-1.5 min-w-10 flex-1 overflow-hidden rounded-full bg-[var(--surface-secondary)]"
                        >
                          <span
                            className="block h-full rounded-full bg-emerald-500/80"
                            style={{ width: `${larguraBarra}%` }}
                          />
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function ResumoAdministradorCard() {
  const [relatorioVendas, setRelatorioVendas] =
    useState<RelatorioVendas | null>(null);
  const [relatorioContas, setRelatorioContas] =
    useState<RelatorioContasFinanceiras | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    const periodo = obterPeriodoAtual();

    void Promise.all([
      relatorioService.obterVendas(periodo.inicio, periodo.fim),
      relatorioService.obterContasFinanceiras(
        periodo.inicio,
        periodo.fim,
        1,
        1
      ),
    ])
      .then(([vendas, contas]) => {
        if (ativo) {
          setRelatorioVendas(vendas);
          setRelatorioContas(contas);
          setErro(null);
        }
      })
      .catch((error: unknown) => {
        console.error("Erro ao carregar o resumo administrativo:", error);
        if (ativo) {
          setErro("Não foi possível carregar os indicadores do período.");
        }
      })
      .finally(() => {
        if (ativo) {
          setLoading(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const periodo = obterPeriodoAtual().descricao;

  return (
    <section className="mb-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium capitalize text-[var(--text-muted)]">
            {periodo}
          </p>
          <h2 className="mt-1 text-base font-semibold text-[var(--text-strong)]">
            Resumo administrativo
          </h2>
        </div>
        {!loading && (
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setTentativa((valor) => valor + 1);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)]"
          >
            <RefreshCw size={14} />
            Atualizar
          </button>
        )}
      </div>

      {loading ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--text-muted)]"
        >
          <LoaderCircle size={17} className="animate-spin" />
          Carregando indicadores...
        </div>
      ) : erro || !relatorioVendas || !relatorioContas ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
        >
          <p className="flex items-center gap-2 text-sm text-[var(--text-strong)]">
            <AlertCircle size={17} className="text-amber-500" />
            {erro ?? "Os indicadores não estão disponíveis."}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setTentativa((valor) => valor + 1);
            }}
            className="text-sm font-semibold text-[var(--text-strong)] underline underline-offset-4"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Indicador
              titulo="Faturamento"
              valor={formatadorMoeda.format(
                relatorioVendas.resumo.faturamentoTotal
              )}
              detalhe="Vendas concluídas no período"
              icon={CircleDollarSign}
            />
            <Indicador
              titulo="Vendas"
              valor={String(relatorioVendas.resumo.quantidadeVendas)}
              detalhe={`${relatorioVendas.resumo.quantidadeCanceladas} canceladas`}
              icon={ShoppingBag}
            />
            <Indicador
              titulo="Ticket médio"
              valor={formatadorMoeda.format(
                relatorioVendas.resumo.ticketMedio
              )}
              detalhe="Por venda concluída"
              icon={TrendingUp}
            />
            <Indicador
              titulo="Contas vencidas"
              valor={formatadorMoeda.format(
                relatorioContas.resumo.receberVencido +
                  relatorioContas.resumo.pagarVencido
              )}
              detalhe={`A receber ${formatadorMoeda.format(relatorioContas.resumo.receberVencido)} · a pagar ${formatadorMoeda.format(relatorioContas.resumo.pagarVencido)}`}
              icon={AlertCircle}
            />
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[1.5fr_1fr]">
            <GraficoVendas relatorio={relatorioVendas} />
            <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
              <h3 className="text-sm font-semibold text-[var(--text-strong)]">
                Contas financeiras
              </h3>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-[var(--text-muted)]">
                    <ArrowDownToLine size={16} />
                    A receber em aberto
                  </span>
                  <strong className="text-[var(--text-strong)]">
                    {formatadorMoeda.format(
                      relatorioContas.resumo.saldoReceberAberto
                    )}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-[var(--text-muted)]">
                    <ArrowUpFromLine size={16} />
                    A pagar em aberto
                  </span>
                  <strong className="text-[var(--text-strong)]">
                    {formatadorMoeda.format(
                      relatorioContas.resumo.saldoPagarAberto
                    )}
                  </strong>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  );
}
