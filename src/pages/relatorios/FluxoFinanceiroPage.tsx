import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  FileSpreadsheet,
  Landmark,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Paginacao } from "../../components/Paginacao";
import {
  FiltroPeriodoRelatorio,
} from "../../features/relatorios/components/FiltroPeriodoRelatorio";
import {
  IndicadorRelatorio,
  RelatorioLayout,
  SecaoRelatorio,
} from "../../features/relatorios/components/RelatorioLayout";
import { relatorioService } from "../../services/relatorioService";
import type {
  MovimentoFluxoRelatorio,
  RelatorioFluxoFinanceiro,
} from "../../types";

const ITENS_POR_PAGINA = 10;
const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
});
const formatadorDataHora = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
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

export function FluxoFinanceiroPage() {
  const [periodoInicial] = useState(obterPeriodoInicial);
  const [dataInicio, setDataInicio] = useState(periodoInicial.inicio);
  const [dataFim, setDataFim] = useState(periodoInicial.fim);
  const [periodoConsultado, setPeriodoConsultado] = useState(periodoInicial);
  const [relatorio, setRelatorio] = useState<RelatorioFluxoFinanceiro | null>(null);
  const [movimentos, setMovimentos] = useState<MovimentoFluxoRelatorio[]>([]);
  const [totalMovimentos, setTotalMovimentos] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [carregandoMovimentos, setCarregandoMovimentos] = useState(true);
  const [exportando, setExportando] = useState(false);

  async function gerarRelatorio(inicio = dataInicio, fim = dataFim) {
    if (inicio > fim) {
      toast.error("A data inicial não pode ser posterior à data final.");
      return;
    }

    try {
      setCarregando(true);
      const dados = await relatorioService.obterFluxoFinanceiro(inicio, fim);
      setRelatorio(dados);
      setPeriodoConsultado({ inicio, fim });
      setPagina(1);
      setCarregandoMovimentos(true);
    } catch (error) {
      console.error("Erro ao carregar fluxo financeiro:", error);
      toast.error("Não foi possível carregar o fluxo financeiro.");
    } finally {
      setCarregando(false);
    }
  }

  async function exportarExcel() {
    try {
      setExportando(true);
      await relatorioService.exportarFluxoFinanceiroExcel(
        periodoConsultado.inicio,
        periodoConsultado.fim
      );
    } catch (error) {
      console.error("Erro ao exportar fluxo financeiro:", error);
      toast.error("Não foi possível exportar o fluxo financeiro.");
    } finally {
      setExportando(false);
    }
  }

  useEffect(() => {
    let ativo = true;
    void relatorioService
      .obterFluxoFinanceiro(periodoInicial.inicio, periodoInicial.fim)
      .then((dados) => {
        if (ativo) {
          setRelatorio(dados);
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          console.error("Erro ao carregar fluxo financeiro:", error);
          toast.error("Não foi possível carregar o fluxo financeiro.");
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [periodoInicial]);

  useEffect(() => {
    let ativo = true;
    void relatorioService
      .obterMovimentosFluxo(
        periodoConsultado.inicio,
        periodoConsultado.fim,
        pagina,
        ITENS_POR_PAGINA
      )
      .then((resultado) => {
        if (ativo) {
          setMovimentos(resultado.dados);
          setTotalMovimentos(resultado.totalRegistros);
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          console.error("Erro ao carregar movimentações do fluxo:", error);
          toast.error("Não foi possível carregar as movimentações.");
          setMovimentos([]);
          setTotalMovimentos(0);
        }
      })
      .finally(() => {
        if (ativo) setCarregandoMovimentos(false);
      });
    return () => {
      ativo = false;
    };
  }, [pagina, periodoConsultado]);

  const indicadores = relatorio
    ? [
        {
          titulo: "Entradas",
          valor: formatadorMoeda.format(relatorio.resumo.totalEntradas),
          descricao: `${relatorio.resumo.quantidadeEntradas} movimentações`,
          icon: ArrowDownLeft,
        },
        {
          titulo: "Saídas",
          valor: formatadorMoeda.format(relatorio.resumo.totalSaidas),
          descricao: `${relatorio.resumo.quantidadeSaidas} movimentações`,
          icon: ArrowUpRight,
        },
        {
          titulo: "Saldo do período",
          valor: formatadorMoeda.format(relatorio.resumo.saldoPeriodo),
          descricao: "Entradas menos saídas",
          icon: TrendingUp,
        },
      ]
    : [];

  return (
    <RelatorioLayout
      titulo="Fluxo financeiro"
      descricao="Acompanhe entradas e saídas realizadas, por dia e categoria."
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
          Carregando fluxo financeiro...
        </div>
      ) : relatorio ? (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-3">
            {indicadores.map((item) => (
              <IndicadorRelatorio key={item.titulo} {...item} />
            ))}
          </div>

          <div className="mb-6 grid gap-6 xl:grid-cols-2">
            <SecaoRelatorio titulo="Movimentação por dia" icon={Banknote}>
              {relatorio.porDia.length ? (
                <div className="mt-5 space-y-3">
                  {relatorio.porDia.map((item) => (
                    <div
                      key={item.data}
                      className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm"
                    >
                      <span className="text-[var(--text-muted)]">
                        {formatadorData.format(new Date(item.data))}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300">
                        + {formatadorMoeda.format(item.entradas)}
                        <span className="mx-2 text-[var(--text-muted)]">/</span>
                        <span className="text-rose-700 dark:text-rose-300">
                          - {formatadorMoeda.format(item.saidas)}
                        </span>
                      </span>
                      <span className="font-semibold text-[var(--text-strong)]">
                        {formatadorMoeda.format(item.saldo)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--text-muted)]">
                  Nenhuma movimentação no período.
                </p>
              )}
            </SecaoRelatorio>

            <SecaoRelatorio titulo="Entradas e saídas por categoria" icon={Landmark}>
              {relatorio.porCategoria.length ? (
                <div className="mt-5 space-y-3">
                  {relatorio.porCategoria.map((item) => (
                    <div
                      key={`${item.tipo}-${item.categoria}`}
                      className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3 text-sm last:border-0"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-strong)]">
                          {item.categoria}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.tipo} · {item.quantidade} movimentações
                        </p>
                      </div>
                      <span className="whitespace-nowrap font-semibold text-[var(--text-strong)]">
                        {formatadorMoeda.format(item.valor)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--text-muted)]">
                  Nenhuma movimentação no período.
                </p>
              )}
            </SecaoRelatorio>
          </div>

          <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <div className="border-b border-[var(--border)] px-5 py-4">
              <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                Movimentações analíticas
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Inclui pagamentos de vendas, recebimentos de crediário e baixas de contas a pagar.
              </p>
            </div>
            {carregandoMovimentos && !movimentos.length ? (
              <p role="status" className="p-8 text-center text-sm text-[var(--text-muted)]">
                Carregando movimentações...
              </p>
            ) : totalMovimentos === 0 ? (
              <p className="p-8 text-center text-sm text-[var(--text-muted)]">
                Nenhuma movimentação encontrada no período.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-muted)]">
                      <tr>
                        <th className="px-4 py-3">Data e hora</th>
                        <th className="px-4 py-3">Descrição</th>
                        <th className="px-4 py-3">Categoria</th>
                        <th className="px-4 py-3">Origem</th>
                        <th className="px-4 py-3 text-right">Entrada</th>
                        <th className="px-4 py-3 text-right">Saída</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {movimentos.map((item) => (
                        <tr key={item.id} className="text-[var(--text)]">
                          <td className="whitespace-nowrap px-4 py-3">
                            {formatadorDataHora.format(new Date(item.dataHora))}
                          </td>
                          <td className="px-4 py-3">{item.descricao}</td>
                          <td className="px-4 py-3">{item.categoria}</td>
                          <td className="px-4 py-3">{item.origem}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-right text-emerald-700 dark:text-emerald-300">
                            {item.entrada ? formatadorMoeda.format(item.entrada) : "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right text-rose-700 dark:text-rose-300">
                            {item.saida ? formatadorMoeda.format(item.saida) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Paginacao
                  paginaAtual={pagina}
                  totalItens={totalMovimentos}
                  itensPorPagina={ITENS_POR_PAGINA}
                  onChange={(novaPagina) => {
                    setCarregandoMovimentos(true);
                    setPagina(novaPagina);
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
