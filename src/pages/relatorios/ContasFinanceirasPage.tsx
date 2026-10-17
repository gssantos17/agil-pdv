import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  FileSpreadsheet,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Paginacao } from "../../components/Paginacao";
import { FiltroPeriodoRelatorio } from "../../features/relatorios/components/FiltroPeriodoRelatorio";
import {
  IndicadorRelatorio,
  RelatorioLayout,
  SecaoRelatorio,
} from "../../features/relatorios/components/RelatorioLayout";
import { relatorioService } from "../../services/relatorioService";
import type { RelatorioContasFinanceiras } from "../../types";

const ITENS_POR_PAGINA = 10;
const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
function formatarDataInput(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function obterPeriodoInicial() {
  const hoje = new Date();
  return {
    inicio: formatarDataInput(new Date(hoje.getFullYear(), hoje.getMonth(), 1)),
    fim: formatarDataInput(hoje),
  };
}

function formatarData(valor: string): string {
  const [ano, mes, dia] = valor.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

function obterStatus(tipo: string, status: number): string {
  if (tipo === "receber") {
    return {
      1: "Pendente",
      2: "Parcial",
      3: "Quitada",
      4: "Cancelada",
    }[status] ?? "Desconhecido";
  }

  return status === 1 ? "Pendente" : status === 2 ? "Quitada" : "Desconhecido";
}

export function ContasFinanceirasPage() {
  const [periodoInicial] = useState(obterPeriodoInicial);
  const [dataInicio, setDataInicio] = useState(periodoInicial.inicio);
  const [dataFim, setDataFim] = useState(periodoInicial.fim);
  const [periodoConsultado, setPeriodoConsultado] = useState(periodoInicial);
  const [relatorio, setRelatorio] = useState<RelatorioContasFinanceiras | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [exportando, setExportando] = useState(false);

  async function gerarRelatorio(
    inicio = dataInicio,
    fim = dataFim,
    paginaSolicitada = 1
  ) {
    if (inicio > fim) {
      toast.error("A data inicial não pode ser posterior à data final.");
      return;
    }

    try {
      setCarregando(true);
      const dados = await relatorioService.obterContasFinanceiras(
        inicio,
        fim,
        paginaSolicitada,
        ITENS_POR_PAGINA
      );
      setRelatorio(dados);
      setPeriodoConsultado({ inicio, fim });
    } catch (error) {
      console.error("Erro ao carregar relatório de contas financeiras:", error);
      toast.error("Não foi possível carregar o relatório de contas.");
    } finally {
      setCarregando(false);
    }
  }

  async function exportarExcel() {
    try {
      setExportando(true);
      await relatorioService.exportarContasFinanceirasExcel(
        periodoConsultado.inicio,
        periodoConsultado.fim
      );
    } catch (error) {
      console.error("Erro ao exportar relatório de contas financeiras:", error);
      toast.error("Não foi possível exportar o relatório para Excel.");
    } finally {
      setExportando(false);
    }
  }

  useEffect(() => {
    let ativo = true;
    void relatorioService
      .obterContasFinanceiras(
        periodoInicial.inicio,
        periodoInicial.fim,
        1,
        ITENS_POR_PAGINA
      )
      .then((dados) => {
        if (ativo) {
          setRelatorio(dados);
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          console.error("Erro ao carregar relatório de contas financeiras:", error);
          toast.error("Não foi possível carregar o relatório de contas.");
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [periodoInicial]);

  const resumo = relatorio?.resumo;
  const indicadores = resumo
    ? [
        {
          titulo: "Vencimentos a receber",
          valor: formatadorMoeda.format(resumo.totalReceberVencimentos),
          descricao: "Contas com vencimento no período",
          icon: ArrowDownLeft,
        },
        {
          titulo: "Recebido no período",
          valor: formatadorMoeda.format(resumo.totalRecebidoNoPeriodo),
          descricao: "Liquidações registradas",
          icon: Wallet,
        },
        {
          titulo: "Vencimentos a pagar",
          valor: formatadorMoeda.format(resumo.totalPagarVencimentos),
          descricao: "Contas com vencimento no período",
          icon: ReceiptText,
        },
        {
          titulo: "Pago no período",
          valor: formatadorMoeda.format(resumo.totalPagoNoPeriodo),
          descricao: "Baixas registradas",
          icon: ArrowUpRight,
        },
      ]
    : [];

  return (
    <RelatorioLayout
      titulo="Contas a pagar e receber"
      descricao="Compare vencimentos, recebimentos, pagamentos e saldos em aberto."
    >
      <FiltroPeriodoRelatorio
        dataInicio={dataInicio}
        dataFim={dataFim}
        dataMaxima={periodoInicial.fim}
        carregando={carregando}
        onDataInicioChange={setDataInicio}
        onDataFimChange={setDataFim}
        onSubmit={(event) => {
          event.preventDefault();
          void gerarRelatorio();
        }}
      >
        {relatorio && (
          <button
            type="button"
            onClick={() => void exportarExcel()}
            disabled={exportando}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-60"
          >
            <FileSpreadsheet size={17} />
            {exportando ? "Preparando Excel..." : "Exportar Excel"}
          </button>
        )}
      </FiltroPeriodoRelatorio>

      {carregando && !relatorio ? (
        <div role="status" className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Carregando relatório de contas...
        </div>
      ) : relatorio ? (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {indicadores.map((item) => (
              <IndicadorRelatorio key={item.titulo} {...item} />
            ))}
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <SecaoRelatorio titulo="Saldos em aberto" icon={Wallet}>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">A receber</dt>
                  <dd className="font-semibold text-[var(--text-strong)]">
                    {formatadorMoeda.format(resumo?.saldoReceberAberto ?? 0)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">A pagar</dt>
                  <dd className="font-semibold text-[var(--text-strong)]">
                    {formatadorMoeda.format(resumo?.saldoPagarAberto ?? 0)}
                  </dd>
                </div>
              </dl>
            </SecaoRelatorio>
            <SecaoRelatorio titulo="Vencidos em aberto" icon={CalendarClock}>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">A receber vencido</dt>
                  <dd className="font-semibold text-rose-700 dark:text-rose-300">
                    {formatadorMoeda.format(resumo?.receberVencido ?? 0)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">A pagar vencido</dt>
                  <dd className="font-semibold text-rose-700 dark:text-rose-300">
                    {formatadorMoeda.format(resumo?.pagarVencido ?? 0)}
                  </dd>
                </div>
              </dl>
            </SecaoRelatorio>
          </div>

          <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <div className="border-b border-[var(--border)] px-5 py-4">
              <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                Contas analíticas
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Inclui contas com vencimento ou liquidação registrada no período.
              </p>
            </div>
            {relatorio.contas.totalRegistros === 0 ? (
              <p className="p-8 text-center text-sm text-[var(--text-muted)]">
                Nenhuma conta encontrada no período.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-muted)]">
                      <tr>
                        <th className="px-4 py-3">Tipo</th>
                        <th className="px-4 py-3">Descrição</th>
                        <th className="px-4 py-3">Cliente / fornecedor</th>
                        <th className="px-4 py-3">Vencimento</th>
                        <th className="px-4 py-3 text-right">Previsto</th>
                        <th className="px-4 py-3 text-right">Liquidado no período</th>
                        <th className="px-4 py-3 text-right">Em aberto</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {relatorio.contas.itens.map((conta) => (
                        <tr key={conta.id} className="text-[var(--text)]">
                          <td className="px-4 py-3 font-medium text-[var(--text-strong)]">
                            {conta.tipo === "receber" ? "A receber" : "A pagar"}
                          </td>
                          <td className="px-4 py-3">{conta.descricao}</td>
                          <td className="px-4 py-3">{conta.nomeRelacionado}</td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {formatarData(conta.dataVencimento)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            {formatadorMoeda.format(conta.valorPrevisto)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            {formatadorMoeda.format(conta.valorRealizado)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                            {formatadorMoeda.format(conta.saldoAberto)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={[
                              "rounded-full px-2.5 py-1 text-xs font-semibold",
                              conta.status === 1 || conta.status === 2
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
                            ].join(" ")}>
                              {obterStatus(conta.tipo, conta.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Paginacao
                  paginaAtual={relatorio.contas.paginaAtual}
                  totalItens={relatorio.contas.totalRegistros}
                  itensPorPagina={relatorio.contas.tamanhoPagina}
                  onChange={(novaPagina) => {
                    void gerarRelatorio(
                      periodoConsultado.inicio,
                      periodoConsultado.fim,
                      novaPagina
                    );
                  }}
                />
              </>
            )}
          </section>
        </>
      ) : null}
    </RelatorioLayout>
  );
}
