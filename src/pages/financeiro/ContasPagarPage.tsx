import { ArrowUpRight, BanknoteArrowDown, Plus, ReceiptText, Search, X } from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import { toast } from "sonner";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { financeiroService } from "../../services/financeiroService";
import { fornecedorService } from "../../services/fornecedorService";
import { StatusContaPagar, type ContaPagar, type Fornecedor } from "../../types";

import { BaixarContaPagarModal } from "./components/BaixarContaPagarModal";
import { HistoricoContaModal } from "./components/HistoricoContaModal";
import { NovaContaPagarModal } from "./components/NovaContaPagarModal";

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

const obterStatusTexto = (status: number) => {
  switch (status) {
    case StatusContaPagar.Pendente:
      return "Pendente";
    case StatusContaPagar.Quitado:
      return "Quitado";
    default:
      return "Desconhecido";
  }
};

export function ContasPagarPage() {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [contas, setContas] = useState<ContaPagar[]>([]);
  const [termoBusca, setTermoBusca] = useState("");
  const [fornecedorFiltro, setFornecedorFiltro] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusContaPagar | "todos">("todos");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [versaoAtualizacao, setVersaoAtualizacao] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalNovaAberta, setModalNovaAberta] = useState(false);
  const [contaSelecionada, setContaSelecionada] = useState<ContaPagar | null>(null);
  const [contaHistoricoSelecionada, setContaHistoricoSelecionada] = useState<ContaPagar | null>(null);
  const buscaDebounced = useDebouncedValue(termoBusca.trim(), 300);

  const fornecedoresOrdenados = useMemo(
    () =>
      [...fornecedores].sort((a, b) =>
        a.nomeFantasia.localeCompare(b.nomeFantasia, "pt-BR")
      ),
    [fornecedores]
  );

  useEffect(() => {
    async function carregarFornecedores() {
      try {
        const response = await fornecedorService.listar();
        setFornecedores(response ?? []);
      } catch (error) {
        console.error("Erro ao buscar fornecedores:", error);
        toast.error("Não foi possível carregar os fornecedores para o cadastro de contas.");
      }
    }

    void carregarFornecedores();
  }, []);

  useEffect(() => {
    let ativo = true;

    if (buscaDebounced !== termoBusca.trim()) {
      return () => {
        ativo = false;
      };
    }

    async function carregarContas() {
      try {
        setLoading(true);

        const response = await financeiroService.listarContasPagar({
          pagina: paginaAtual,
          limite: 10,
          fornecedorId: fornecedorFiltro
            ? Number(fornecedorFiltro)
            : undefined,
          busca: buscaDebounced || undefined,
          status: statusFiltro === "todos" ? undefined : statusFiltro,
          dataInicio: dataInicio || undefined,
          dataFim: dataFim || undefined,
        });

        const totalPaginas = Math.max(response.totalPaginas ?? 0, 1);
        if (paginaAtual > totalPaginas) {
          setPaginaAtual(totalPaginas);
          return;
        }

        if (!ativo) {
          return;
        }

        setContas(response.dados ?? []);
        setTotalRegistros(response.totalRegistros ?? 0);
      } catch (error) {
        if (!ativo) {
          return;
        }

        console.error("Erro ao carregar contas a pagar:", error);
        toast.error("Não foi possível carregar as contas a pagar.");
        setContas([]);
        setTotalRegistros(0);
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    void carregarContas();
    return () => {
      ativo = false;
    };
  }, [
    paginaAtual,
    termoBusca,
    buscaDebounced,
    fornecedorFiltro,
    statusFiltro,
    dataInicio,
    dataFim,
    versaoAtualizacao,
  ]);

  const resumo = useMemo(() => {
    const pendentes = contas.filter((conta) => conta.status === StatusContaPagar.Pendente).length;
    const quitadas = contas.filter((conta) => conta.status === StatusContaPagar.Quitado).length;
    const valorTotal = contas.reduce((total, conta) => total + conta.valor, 0);

    return {
      total: totalRegistros,
      pendentes,
      quitadas,
      valorTotal,
    };
  }, [contas, totalRegistros]);

  const summaryCards = [
    {
      label: "Resultados",
      value: resumo.total,
      hint: "Contas que correspondem aos filtros",
      icon: ReceiptText,
      tone: "default" as const,
    },
    {
      label: "Pendentes nesta página",
      value: resumo.pendentes,
      hint: "Contas exibidas",
      icon: ArrowUpRight,
      tone: "amber" as const,
    },
    {
      label: "Quitadas nesta página",
      value: resumo.quitadas,
      hint: "Contas exibidas",
      icon: BanknoteArrowDown,
      tone: "emerald" as const,
    },
    {
      label: "Valor nesta página",
      value: formatarMoeda(resumo.valorTotal),
      hint: "Soma das contas exibidas",
      icon: BanknoteArrowDown,
      tone: "red" as const,
    },
  ];

  function handleNovaConta() {
    setModalNovaAberta(false);
    setPaginaAtual(1);
    setVersaoAtualizacao((atual) => atual + 1);
  }

  function handleBaixaRegistrada() {
    setContaSelecionada(null);
    setVersaoAtualizacao((atual) => atual + 1);
    toast.success("Baixa registrada com sucesso.");
  }

  function limparFiltros() {
    setTermoBusca("");
    setFornecedorFiltro("");
    setStatusFiltro("todos");
    setDataInicio("");
    setDataFim("");
    setPaginaAtual(1);
  }

  const possuiFiltros =
    termoBusca.trim() !== "" ||
    fornecedorFiltro !== "" ||
    statusFiltro !== "todos" ||
    dataInicio !== "" ||
    dataFim !== "";

  return (
    <>
      <CrudPage
        title="Contas a pagar"
        description="Controle pagamentos, vencimentos e baixas de fornecedores."
        primaryAction={
          <button
            type="button"
            onClick={() => setModalNovaAberta(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <Plus size={17} />
            Nova conta
          </button>
        }
        summaryCards={summaryCards}
        filters={
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={termoBusca}
                onChange={(event) => {
                  setTermoBusca(event.target.value);
                  setPaginaAtual(1);
                }}
                placeholder="Buscar por descrição ou nº da conta"
                aria-label="Buscar por descrição ou número da conta"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              />
            </div>

            <select
              value={fornecedorFiltro}
              onChange={(event) => {
                setFornecedorFiltro(event.target.value);
                setPaginaAtual(1);
              }}
              aria-label="Filtrar por fornecedor"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            >
              <option value="">Todos os fornecedores</option>
              {fornecedoresOrdenados.map((fornecedor) => (
                <option key={fornecedor.id} value={fornecedor.id}>
                  {fornecedor.nomeFantasia}
                </option>
              ))}
            </select>

            <select
              value={statusFiltro}
              onChange={(event) => {
                const valor = event.target.value;
                setStatusFiltro(
                  valor === "todos"
                    ? "todos"
                    : (Number(valor) as StatusContaPagar)
                );
                setPaginaAtual(1);
              }}
              aria-label="Filtrar por status"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            >
              <option value="todos">Todos os status</option>
              <option value={StatusContaPagar.Pendente}>Pendente</option>
              <option value={StatusContaPagar.Quitado}>Quitado</option>
            </select>

            <input
              type="date"
              value={dataInicio}
              max={dataFim || undefined}
              onChange={(event) => {
                setDataInicio(event.target.value);
                setPaginaAtual(1);
              }}
              aria-label="Vencimento a partir de"
              title="Vencimento a partir de"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />

            <input
              type="date"
              value={dataFim}
              min={dataInicio || undefined}
              onChange={(event) => {
                setDataFim(event.target.value);
                setPaginaAtual(1);
              }}
              aria-label="Vencimento até"
              title="Vencimento até"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />

            <button
              type="button"
              onClick={limparFiltros}
              disabled={!possuiFiltros}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={16} />
              Limpar
            </button>
          </div>
        }
        loading={loading || buscaDebounced !== termoBusca.trim()}
        totalItems={totalRegistros}
        currentPage={paginaAtual}
        itemsPerPage={10}
        onPageChange={setPaginaAtual}
      >
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                <th className="px-4 py-3 font-medium">Fornecedor</th>
                <th className="px-4 py-3 font-medium">Descrição</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">Vencimento</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-center font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {contas.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-sm text-[var(--text-muted)]"
                  >
                    {possuiFiltros
                      ? "Nenhuma conta corresponde aos filtros informados."
                      : "Ainda não há conta a pagar cadastrada."}
                  </td>
                </tr>
              ) : contas.map((conta) => (
                <tr key={conta.id} className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70">
                  <td className="px-4 py-4 font-medium text-[var(--text-strong)]">{conta.nomeFornecedor ?? "Fornecedor"}</td>
                  <td className="px-4 py-4 text-[var(--text)]">{conta.descricao}</td>
                  <td className="px-4 py-4 font-semibold text-[var(--text-strong)]">{formatarMoeda(conta.valor)}</td>
                  <td className="px-4 py-4 text-[var(--text)]">{formatarData(conta.dataVencimento)}</td>
                  <td className="px-4 py-4">
                    <span
                      className={[
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                        conta.status === StatusContaPagar.Quitado
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
                      ].join(" ")}
                    >
                      {obterStatusTexto(conta.status)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setContaHistoricoSelecionada(conta)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface)]"
                      >
                        Histórico
                      </button>
                      <button
                        type="button"
                        onClick={() => setContaSelecionada(conta)}
                        disabled={conta.status === StatusContaPagar.Quitado}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Baixar conta
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CrudPage>

      <NovaContaPagarModal
        aberto={modalNovaAberta}
        fornecedores={fornecedores}
        onClose={() => setModalNovaAberta(false)}
        onContaCriada={handleNovaConta}
      />

      <BaixarContaPagarModal
        aberto={contaSelecionada !== null}
        conta={contaSelecionada}
        onClose={() => setContaSelecionada(null)}
        onBaixaRegistrada={handleBaixaRegistrada}
      />

      <HistoricoContaModal
        aberto={contaHistoricoSelecionada !== null}
        conta={contaHistoricoSelecionada}
        tipo="pagar"
        onClose={() => setContaHistoricoSelecionada(null)}
      />
    </>
  );
}
