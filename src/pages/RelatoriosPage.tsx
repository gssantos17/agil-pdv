import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  FileSpreadsheet,
  LoaderCircle,
  Package,
  ReceiptText,
  TrendingUp,
} from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";

import { Paginacao } from "../components/Paginacao";
import { relatorioService } from "../services/relatorioService";
import { vendaService } from "../services/vendaService";
import { StatusVenda, type RelatorioVendas, type Venda, type VendaAnaliticaRelatorio } from "../types";
import { FiltroPeriodoRelatorio } from "../feature/relatorios/components/FiltroPeriodoRelatorio";
import {
  IndicadorRelatorio,
  RelatorioLayout,
  SecaoRelatorio,
} from "../feature/relatorios/components/RelatorioLayout";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorQuantidade = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 3,
});

const formatadorDataHora = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

const VENDAS_POR_PAGINA = 10;

function formatarDataInput(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function obterInicioDoMes(data: Date): string {
  return formatarDataInput(new Date(data.getFullYear(), data.getMonth(), 1));
}

function formatarData(valor: string): string {
  const [ano, mes, dia] = valor.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export function RelatoriosPage() {
  const [periodoInicial] = useState(() => {
    const hoje = new Date();
    return {
      inicio: obterInicioDoMes(hoje),
      fim: formatarDataInput(hoje),
    };
  });
  const [dataInicio, setDataInicio] = useState(periodoInicial.inicio);
  const [dataFim, setDataFim] = useState(periodoInicial.fim);
  const [periodoConsultado, setPeriodoConsultado] = useState(periodoInicial);
  const [relatorio, setRelatorio] = useState<RelatorioVendas | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportando, setExportando] = useState(false);
  const [vendasAnaliticas, setVendasAnaliticas] = useState<VendaAnaliticaRelatorio[]>([]);
  const [totalVendasAnaliticas, setTotalVendasAnaliticas] = useState(0);
  const [paginaAnalitica, setPaginaAnalitica] = useState(1);
  const [loadingAnalitico, setLoadingAnalitico] = useState(true);
  const [vendaExpandidaId, setVendaExpandidaId] = useState<number | null>(null);
  const [detalhesVendas, setDetalhesVendas] = useState<Record<number, Venda>>({});
  const [loadingDetalheId, setLoadingDetalheId] = useState<number | null>(null);

  async function carregarRelatorio(inicio = dataInicio, fim = dataFim) {
    if (inicio > fim) {
      toast.error("A data inicial não pode ser posterior à data final.");
      return;
    }

    try {
      setLoading(true);
      const dados = await relatorioService.obterVendas(inicio, fim);
      setRelatorio(dados);
      if (
        inicio !== periodoConsultado.inicio ||
        fim !== periodoConsultado.fim ||
        paginaAnalitica !== 1
      ) {
        setLoadingAnalitico(true);
      }
      setPeriodoConsultado({ inicio, fim });
      setPaginaAnalitica(1);
      setVendaExpandidaId(null);
    } catch (error) {
      console.error("Erro ao carregar relatório de vendas:", error);
      toast.error("Não foi possível carregar o relatório de vendas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ativo = true;

    void relatorioService
      .obterVendasAnaliticas(
        periodoConsultado.inicio,
        periodoConsultado.fim,
        paginaAnalitica,
        VENDAS_POR_PAGINA
      )
      .then((resultado) => {
        if (ativo) {
          setVendasAnaliticas(resultado.dados);
          setTotalVendasAnaliticas(resultado.totalRegistros);
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          console.error("Erro ao carregar vendas analíticas:", error);
          toast.error("Não foi possível carregar as vendas detalhadas.");
          setVendasAnaliticas([]);
          setTotalVendasAnaliticas(0);
        }
      })
      .finally(() => {
        if (ativo) {
          setLoadingAnalitico(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [paginaAnalitica, periodoConsultado]);

  async function alternarDetalhesVenda(vendaId: number) {
    if (vendaExpandidaId === vendaId) {
      setVendaExpandidaId(null);
      return;
    }

    setVendaExpandidaId(vendaId);
    if (detalhesVendas[vendaId]) {
      return;
    }

    try {
      setLoadingDetalheId(vendaId);
      const venda = await vendaService.buscarPorId(vendaId);
      setDetalhesVendas((atuais) => ({ ...atuais, [vendaId]: venda }));
    } catch (error) {
      console.error("Erro ao carregar itens da venda:", error);
      toast.error("Não foi possível carregar os produtos desta venda.");
      setVendaExpandidaId(null);
    } finally {
      setLoadingDetalheId(null);
    }
  }

  function alterarPaginaAnalitica(pagina: number) {
    setVendaExpandidaId(null);
    setLoadingAnalitico(true);
    setPaginaAnalitica(pagina);
  }

  async function exportarRelatorioExcel() {
    if (!relatorio) {
      return;
    }

    try {
      setExportando(true);
      await relatorioService.exportarVendasExcel(
        relatorio.dataInicio.slice(0, 10),
        relatorio.dataFim.slice(0, 10)
      );
    } catch (error) {
      console.error("Erro ao exportar relatório de vendas:", error);
      toast.error("Não foi possível exportar o relatório para Excel.");
    } finally {
      setExportando(false);
    }
  }

  useEffect(() => {
    let ativo = true;

    void relatorioService
      .obterVendas(periodoInicial.inicio, periodoInicial.fim)
      .then((dados) => {
        if (ativo) {
          setRelatorio(dados);
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          console.error("Erro ao carregar relatório de vendas:", error);
          toast.error("Não foi possível carregar o relatório de vendas.");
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
  }, [periodoInicial]);

  const maiorFaturamentoDiario = Math.max(
    ...((relatorio?.vendasPorDia ?? []).map((venda) => venda.faturamento)),
    0
  );
  const maiorPagamento = Math.max(
    ...((relatorio?.formasPagamento ?? []).map((forma) => forma.valorTotal)),
    0
  );
  const maiorProduto = Math.max(
    ...((relatorio?.produtosMaisVendidos ?? []).map((produto) => produto.quantidadeVendida)),
    0
  );

  const cards = relatorio
    ? [
        {
          titulo: "Faturamento",
          valor: formatadorMoeda.format(relatorio.resumo.faturamentoTotal),
          descricao: "Vendas concluídas no período",
          icon: CircleDollarSign,
        },
        {
          titulo: "Vendas concluídas",
          valor: formatadorQuantidade.format(relatorio.resumo.quantidadeVendas),
          descricao: `${formatadorQuantidade.format(relatorio.resumo.quantidadeCanceladas)} canceladas`,
          icon: ReceiptText,
        },
        {
          titulo: "Ticket médio",
          valor: formatadorMoeda.format(relatorio.resumo.ticketMedio),
          descricao: "Valor médio por venda concluída",
          icon: TrendingUp,
        },
      ]
    : [];

  return (
    <RelatorioLayout
      titulo="Relatório de vendas"
      descricao="Acompanhe faturamento, formas de pagamento e produtos vendidos."
    >
      <FiltroPeriodoRelatorio
        dataInicio={dataInicio}
        dataFim={dataFim}
        dataMaxima={periodoInicial.fim}
        carregando={loading}
        onDataInicioChange={setDataInicio}
        onDataFimChange={setDataFim}
        onSubmit={(event) => {
          event.preventDefault();
          void carregarRelatorio();
        }}
      >
        {relatorio && (
          <button
            type="button"
            onClick={() => void exportarRelatorioExcel()}
            disabled={exportando}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileSpreadsheet size={17} />
            {exportando ? "Preparando Excel..." : "Exportar Excel"}
          </button>
        )}
      </FiltroPeriodoRelatorio>

      {loading && !relatorio ? (
        <div role="status" className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Carregando relatório...
        </div>
      ) : relatorio ? (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-3">
            {cards.map((card) => (
              <IndicadorRelatorio
                key={card.titulo}
                titulo={card.titulo}
                valor={card.valor}
                descricao={card.descricao}
                icon={card.icon}
              />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <SecaoRelatorio
              titulo="Formas de pagamento"
              icon={CircleDollarSign}
            >
              {relatorio.formasPagamento.length ? (
                <div className="mt-5 space-y-4">
                  {relatorio.formasPagamento.map((forma) => (
                    <div key={forma.formaPagamento}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-[var(--text-strong)]">{forma.descricao}</span>
                        <span className="shrink-0 text-[var(--text-muted)]">
                          {formatadorMoeda.format(forma.valorTotal)} · {forma.quantidadePagamentos}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                        <div
                          className="h-full rounded-full bg-slate-600 dark:bg-slate-300"
                          style={{ width: `${maiorPagamento ? (forma.valorTotal / maiorPagamento) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--text-muted)]">Nenhum pagamento no período.</p>
              )}
            </SecaoRelatorio>

            <SecaoRelatorio
              titulo="Produtos mais vendidos"
              icon={Package}
            >
              {relatorio.produtosMaisVendidos.length ? (
                <div className="mt-5 space-y-4">
                  {relatorio.produtosMaisVendidos.map((produto) => (
                    <div key={produto.produtoId}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="truncate font-medium text-[var(--text-strong)]">{produto.nomeProduto}</span>
                        <span className="shrink-0 text-[var(--text-muted)]">
                          {formatadorQuantidade.format(produto.quantidadeVendida)} · {formatadorMoeda.format(produto.valorVendido)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                        <div
                          className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
                          style={{ width: `${maiorProduto ? (produto.quantidadeVendida / maiorProduto) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--text-muted)]">Nenhum produto vendido no período.</p>
              )}
            </SecaoRelatorio>

            <div className="xl:col-span-2">
              <SecaoRelatorio titulo="Vendas por dia" icon={BarChart3}>
              {relatorio.vendasPorDia.length ? (
                <div className="mt-5 space-y-3">
                  {relatorio.vendasPorDia.map((venda) => (
                    <div key={venda.data} className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                      <span className="text-[var(--text-muted)]">{formatarData(venda.data)}</span>
                      <div className="h-3 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                        <div
                          className="h-full rounded-full bg-blue-600 dark:bg-blue-400"
                          style={{ width: `${maiorFaturamentoDiario ? (venda.faturamento / maiorFaturamentoDiario) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-right font-medium text-[var(--text-strong)]">
                        {formatadorMoeda.format(venda.faturamento)} <span className="font-normal text-[var(--text-muted)]">({venda.quantidadeVendas})</span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--text-muted)]">Nenhuma venda concluída no período.</p>
              )}
              </SecaoRelatorio>
            </div>
          </div>

          <section className="mt-8 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <div className="border-b border-[var(--border)] px-5 py-4">
              <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                Vendas analíticas
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Consulte cada venda e expanda uma linha para ver os produtos.
              </p>
            </div>

            {loadingAnalitico && !vendasAnaliticas.length ? (
              <div role="status" className="flex items-center justify-center gap-2 p-8 text-sm text-[var(--text-muted)]">
                <LoaderCircle size={17} className="animate-spin" />
                Carregando vendas...
              </div>
            ) : totalVendasAnaliticas === 0 ? (
              <p className="p-8 text-center text-sm text-[var(--text-muted)]">
                Nenhuma venda encontrada no período.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1040px] text-left text-sm">
                    <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-muted)]">
                      <tr>
                        <th className="w-12 px-4 py-3" aria-label="Detalhes" />
                        <th className="px-4 py-3">Número</th>
                        <th className="px-4 py-3">Data e hora</th>
                        <th className="px-4 py-3">Operador</th>
                        <th className="px-4 py-3">Cliente</th>
                        <th className="px-4 py-3">Entrega</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Pagamento</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {vendasAnaliticas.map((venda) => {
                        const expandida = vendaExpandidaId === venda.id;
                        const detalhe = detalhesVendas[venda.id];

                        return (
                          <Fragment key={venda.id}>
                            <tr className="text-[var(--text)]">
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  aria-label={expandida ? "Ocultar produtos" : "Ver produtos"}
                                  aria-expanded={expandida}
                                  disabled={loadingDetalheId === venda.id}
                                  onClick={() => void alternarDetalhesVenda(venda.id)}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:opacity-50"
                                >
                                  {loadingDetalheId === venda.id ? (
                                    <LoaderCircle size={16} className="animate-spin" />
                                  ) : expandida ? (
                                    <ChevronDown size={16} />
                                  ) : (
                                    <ChevronRight size={16} />
                                  )}
                                </button>
                              </td>
                              <td className="px-4 py-3 font-semibold text-[var(--text-strong)]">
                                #{venda.numeroSequencial}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3">
                                {formatadorDataHora.format(new Date(venda.dataHora))}
                              </td>
                              <td className="px-4 py-3">{venda.nomeOperador}</td>
                              <td className="px-4 py-3">{venda.nomeCliente}</td>
                              <td className="max-w-56 px-4 py-3">
                                {venda.enderecoEntrega ? (
                                  <span className="block whitespace-pre-wrap">{venda.enderecoEntrega}</span>
                                ) : (
                                  <span className="text-[var(--text-muted)]">Retirada</span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 font-medium">
                                {formatadorMoeda.format(venda.total)}
                              </td>
                              <td className="px-4 py-3">{venda.pagamentos}</td>
                              <td className="px-4 py-3">
                                <span className={[
                                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                                  venda.status === StatusVenda.Cancelada
                                    ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
                                ].join(" ")}>
                                  {venda.status === StatusVenda.Cancelada ? "Cancelada" : "Concluída"}
                                </span>
                              </td>
                            </tr>
                            {expandida && (
                              <tr className="bg-[var(--surface-secondary)]">
                                <td colSpan={9} className="px-8 py-4">
                                  {detalhe ? (
                                    detalhe.itens.length ? (
                                      <div className="overflow-x-auto">
                                        <table className="w-full min-w-[560px] text-left text-xs">
                                          <thead className="text-[var(--text-muted)]">
                                            <tr>
                                              <th className="py-2 pr-4">Produto</th>
                                              <th className="py-2 pr-4">Quantidade</th>
                                              <th className="py-2 pr-4">Preço unitário</th>
                                              <th className="py-2 text-right">Subtotal</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-[var(--border)]">
                                            {detalhe.itens.map((item) => (
                                              <tr key={item.id}>
                                                <td className="py-2 pr-4 font-medium text-[var(--text-strong)]">
                                                  {item.nomeProduto}
                                                </td>
                                                <td className="py-2 pr-4">
                                                  {formatadorQuantidade.format(item.quantidade)}
                                                </td>
                                                <td className="py-2 pr-4">
                                                  {formatadorMoeda.format(item.precoUnitario)}
                                                </td>
                                                <td className="py-2 text-right">
                                                  {formatadorMoeda.format(item.subtotalItem)}
                                                </td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                    ) : (
                                      <p className="text-sm text-[var(--text-muted)]">
                                        Esta venda não possui produtos registrados.
                                      </p>
                                    )
                                  ) : (
                                    <p className="text-sm text-[var(--text-muted)]">
                                      Carregando produtos...
                                    </p>
                                  )}
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {loadingAnalitico && (
                  <p role="status" className="px-5 py-2 text-xs text-[var(--text-muted)]">
                    Atualizando lista...
                  </p>
                )}
                <Paginacao
                  paginaAtual={paginaAnalitica}
                  totalItens={totalVendasAnaliticas}
                  itensPorPagina={VENDAS_POR_PAGINA}
                  onChange={alterarPaginaAnalitica}
                />
              </>
            )}
          </section>
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <BarChart3 size={36} className="mx-auto text-[var(--text-muted)]" />
          <h2 className="mt-3 font-semibold text-[var(--text-strong)]">Gere um relatório de vendas</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Escolha um período para consultar os indicadores da loja.</p>
        </div>
      )}
    </RelatorioLayout>
  );
}
