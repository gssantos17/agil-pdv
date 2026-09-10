import {
  ArrowRight,
  Building2,
  CircleDollarSign,
  Search,
  UserRound,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import { toast } from "sonner";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { financeiroService } from "../../services/financeiroService";
import {
  StatusContaPagar,
  StatusContaReceber,
  type ContaPagar,
  type ContaReceber,
  type MovimentacaoFinanceira,
} from "../../types";

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);

const formatarData = (valor: string | null | undefined) => {
  if (!valor) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
  }).format(new Date(valor));
};

const formatarDataHora = (valor: string | null | undefined) => {
  if (!valor) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(valor));
};

const obterStatusReceberTexto = (status: number) => {
  switch (status) {
    case StatusContaReceber.Pendente:
      return "Pendente";
    case StatusContaReceber.Parcial:
      return "Parcial";
    case StatusContaReceber.Quitado:
      return "Quitado";
    case StatusContaReceber.Cancelada:
      return "Cancelada";
    default:
      return "Desconhecido";
  }
};

const obterStatusPagarTexto = (status: number) => {
  switch (status) {
    case StatusContaPagar.Pendente:
      return "Pendente";
    case StatusContaPagar.Quitado:
      return "Quitado";
    default:
      return "Desconhecido";
  }
};

const obterDescricaoEvento = (tipoEvento: number) => {
  switch (tipoEvento) {
    case 1:
      return "Criação";
    case 2:
      return "Pagamento";
    case 3:
      return "Baixa";
    case 4:
      return "Cancelamento";
    case 5:
      return "Ajuste";
    case 6:
      return "Reabertura";
    default:
      return "Movimentação";
  }
};

type TipoFinanceiro = "receber" | "pagar";

interface ItemHistoricoFinanceiro {
  id: number;
  tipo: TipoFinanceiro;
  nome: string;
  descricao: string;
  valor: number;
  status: number;
  dataVencimento: string;
}

export function HistoricoFinanceiroPage() {
  const [contasReceber, setContasReceber] = useState<ContaReceber[]>([]);
  const [contasPagar, setContasPagar] = useState<ContaPagar[]>([]);
  const [termoBusca, setTermoBusca] = useState("");
  const [loading, setLoading] = useState(true);
  const [contaSelecionada, setContaSelecionada] = useState<string | null>(null);
  const [historicoSelecionado, setHistoricoSelecionado] = useState<MovimentacaoFinanceira[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);

  useEffect(() => {
    async function carregarDados() {
      try {
        setLoading(true);

        const [respostaReceber, respostaPagar] = await Promise.all([
          financeiroService.listarContasReceber({ pagina: 1, limite: 200 }),
          financeiroService.listarContasPagar({ pagina: 1, limite: 200 }),
        ]);

        setContasReceber(respostaReceber.dados ?? []);
        setContasPagar(respostaPagar.dados ?? []);
      } catch (error) {
        console.error("Erro ao carregar histórico financeiro:", error);
        toast.error("Não foi possível carregar o histórico financeiro.");
      } finally {
        setLoading(false);
      }
    }

    void carregarDados();
  }, []);

  const itensFinanceiros = useMemo<ItemHistoricoFinanceiro[]>(() => {
    const termo = termoBusca.trim().toLowerCase();

    const itens: ItemHistoricoFinanceiro[] = [
      ...contasReceber.map((conta) => ({
        id: conta.id,
        tipo: "receber" as const,
        nome: conta.nomeCliente ?? "Cliente",
        descricao: conta.descricao,
        valor: conta.saldoDevedor,
        status: conta.status,
        dataVencimento: conta.dataVencimento,
      })),
      ...contasPagar.map((conta) => ({
        id: conta.id,
        tipo: "pagar" as const,
        nome: conta.nomeFornecedor ?? "Fornecedor",
        descricao: conta.descricao,
        valor: conta.valor,
        status: conta.status,
        dataVencimento: conta.dataVencimento,
      })),
    ];

    return itens
      .filter((item) => {
        if (!termo) {
          return true;
        }

        return `${item.nome} ${item.descricao}`.toLowerCase().includes(termo);
      })
      .sort(
        (itemA, itemB) =>
          new Date(itemA.dataVencimento).getTime() - new Date(itemB.dataVencimento).getTime()
      );
  }, [contasPagar, contasReceber, termoBusca]);

  async function handleSelecionarConta(item: ItemHistoricoFinanceiro) {
    const chave = `${item.tipo}:${item.id}`;

    if (contaSelecionada === chave) {
      setContaSelecionada(null);
      setHistoricoSelecionado([]);
      return;
    }

    try {
      setCarregandoHistorico(true);
      const movimentos =
        item.tipo === "receber"
          ? await financeiroService.listarHistoricoContaReceber(item.id)
          : await financeiroService.listarHistoricoContaPagar(item.id);

      setHistoricoSelecionado(movimentos);
      setContaSelecionada(chave);
    } catch (error) {
      console.error("Erro ao buscar histórico da conta:", error);
      toast.error("Não foi possível carregar o histórico desta conta.");
      setHistoricoSelecionado([]);
    } finally {
      setCarregandoHistorico(false);
    }
  }

  const totalContas = itensFinanceiros.length;
  const valorReceber = contasReceber.reduce((total, conta) => total + conta.saldoDevedor, 0);
  const valorPagar = contasPagar.reduce((total, conta) => total + conta.valor, 0);

  const summaryCards = [
    {
      label: "Contas em análise",
      value: totalContas,
      hint: "Registros no relatório",
      icon: CircleDollarSign,
      tone: "default" as const,
    },
    {
      label: "Clientes",
      value: contasReceber.length,
      hint: "Contas a receber",
      icon: UserRound,
      tone: "sky" as const,
    },
    {
      label: "Fornecedores",
      value: contasPagar.length,
      hint: "Contas a pagar",
      icon: Building2,
      tone: "amber" as const,
    },
    {
      label: "Saldo consolidado",
      value: formatarMoeda(valorReceber - valorPagar),
      hint: "Receitas menos despesas",
      icon: CircleDollarSign,
      tone: "emerald" as const,
    },
  ];

  const emptyState = (
    <>
      <CircleDollarSign size={44} className="mb-4 text-[var(--text-muted)]" />
      <h2 className="text-lg font-semibold text-[var(--text-strong)]">Nenhum registro encontrado</h2>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Ainda não há contas ou movimentações para exibir com o filtro atual.
      </p>
    </>
  );

  return (
    <CrudPage
      title="Histórico financeiro"
      description="Resumo consolidado de contas e movimentações por cliente e fornecedor, com detalhes ao clicar na linha."
      summaryCards={summaryCards}
      filters={
        <div className="relative">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="search"
            value={termoBusca}
            onChange={(event) => setTermoBusca(event.target.value)}
            placeholder="Buscar cliente, fornecedor ou descrição"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
          />
        </div>
      }
      loading={loading}
      emptyState={emptyState}
      totalItems={itensFinanceiros.length}
      currentPage={1}
      itemsPerPage={10}
      onPageChange={() => undefined}
    >
      <div className="space-y-3 p-4">
        {itensFinanceiros.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--text-muted)]">
            Nenhum resultado encontrado.
          </div>
        ) : (
          itensFinanceiros.map((item) => {
            const chave = `${item.tipo}:${item.id}`;
            const aberto = contaSelecionada === chave;

            return (
              <div
                key={chave}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 transition hover:border-[var(--border-strong)]"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => void handleSelecionarConta(item)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      void handleSelecionarConta(item);
                    }
                  }}
                  className="flex cursor-pointer flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[var(--text-muted)]">
                      <ArrowRight size={14} />
                      <span className="text-[11px] font-medium uppercase tracking-[0.12em]">
                        {item.tipo === "receber" ? "Conta a receber" : "Conta a pagar"}
                      </span>
                    </div>

                    <h3 className="mt-2 truncate text-base font-semibold text-[var(--text-strong)]">
                      {item.descricao}
                    </h3>

                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                      {item.nome} · Vencimento: {formatarData(item.dataVencimento)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    <div className="text-right">
                      <div className="text-lg font-semibold text-[var(--text-strong)]">
                        {formatarMoeda(item.valor)}
                      </div>
                      <span
                        className={[
                          "mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                          item.tipo === "receber"
                            ? item.status === StatusContaReceber.Quitado
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                            : item.status === StatusContaPagar.Quitado
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
                        ].join(" ")}
                      >
                        {item.tipo === "receber"
                          ? obterStatusReceberTexto(item.status)
                          : obterStatusPagarTexto(item.status)}
                      </span>
                    </div>
                  </div>
                </div>

                {aberto && (
                  <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                    {carregandoHistorico && contaSelecionada === chave ? (
                      <div className="flex items-center gap-3 py-4 text-sm text-[var(--text-muted)]">
                        <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-transparent" />
                        Carregando movimentações...
                      </div>
                    ) : historicoSelecionado.length === 0 ? (
                      <div className="py-4 text-sm text-[var(--text-muted)]">
                        Nenhuma movimentação registrada para esta conta.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {historicoSelecionado.map((movimento) => (
                          <div
                            key={movimento.id}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-3"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="text-sm font-semibold text-[var(--text-strong)]">
                                  {obterDescricaoEvento(movimento.tipoEvento)}
                                </p>
                                <p className="text-xs text-[var(--text-muted)]">
                                  {formatarDataHora(movimento.dataHora)}
                                </p>
                              </div>

                              <div className="text-right">
                                <p className="text-sm font-semibold text-[var(--text-strong)]">
                                  {formatarMoeda(movimento.valor)}
                                </p>
                                <p className="text-xs text-[var(--text-muted)]">
                                  {movimento.saldoAnterior != null ? formatarMoeda(movimento.saldoAnterior) : "-"} → {movimento.saldoPosterior != null ? formatarMoeda(movimento.saldoPosterior) : "-"}
                                </p>
                              </div>
                            </div>

                            {movimento.observacao && (
                              <p className="mt-2 text-xs text-[var(--text-muted)]">
                                {movimento.observacao}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </CrudPage>
  );
}
