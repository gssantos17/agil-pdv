import { ArrowUpRight, CircleAlert, CircleCheck, Plus, ReceiptText, Search, X } from "lucide-react";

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
import { ResumoContaFinanceiraModal } from "./components/ResumoContaFinanceiraModal";
import { formatarData, formatarMoeda, obterDiasEmAtraso } from "./formatadores";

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
  const [contaResumoSelecionada, setContaResumoSelecionada] = useState<ContaPagar | null>(null);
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
    const valorEmAberto = contas
      .filter((conta) => conta.status === StatusContaPagar.Pendente)
      .reduce((total, conta) => total + conta.valor, 0);
    const vencidas = contas.filter(
      (conta) => conta.status === StatusContaPagar.Pendente && obterDiasEmAtraso(conta.dataVencimento) > 0
    );

    return {
      total: totalRegistros,
      pendentes,
      quitadas,
      valorEmAberto,
      vencidas: vencidas.length,
      valorVencido: vencidas.reduce((total, conta) => total + conta.valor, 0),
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
      label: "Em aberto nesta página",
      value: formatarMoeda(resumo.valorEmAberto),
      hint: `${resumo.pendentes} conta(s) pendente(s) na página atual`,
      icon: ArrowUpRight,
      tone: "amber" as const,
    },
    {
      label: "Vencidas nesta página",
      value: resumo.vencidas,
      hint: `${formatarMoeda(resumo.valorVencido)} em atraso`,
      icon: CircleAlert,
      tone: "red" as const,
    },
    {
      label: "Quitadas nesta página",
      value: resumo.quitadas,
      hint: "Contas exibidas na página atual",
      icon: CircleCheck,
      tone: "emerald" as const,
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
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(16rem,2fr)_minmax(12rem,1.2fr)_minmax(10rem,1fr)_minmax(10rem,1fr)_minmax(10rem,1fr)_auto]">
            <label className="min-w-0 text-xs font-medium text-[var(--text-muted)]">
              Busca
              <span className="relative mt-1.5 block">
                <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="search" value={termoBusca} onChange={(event) => { setTermoBusca(event.target.value); setPaginaAtual(1); }} placeholder="Descrição ou nº da conta" aria-label="Buscar por descrição ou número da conta" className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10" />
              </span>
            </label>

            <label className="text-xs font-medium text-[var(--text-muted)]">
              Fornecedor
              <select value={fornecedorFiltro} onChange={(event) => { setFornecedorFiltro(event.target.value); setPaginaAtual(1); }} aria-label="Filtrar por fornecedor" className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10">
                <option value="">Todos os fornecedores</option>
                {fornecedoresOrdenados.map((fornecedor) => <option key={fornecedor.id} value={fornecedor.id}>{fornecedor.nomeFantasia}</option>)}
              </select>
            </label>

            <label className="text-xs font-medium text-[var(--text-muted)]">
              Situação
              <select value={statusFiltro} onChange={(event) => { const valor = event.target.value; setStatusFiltro(valor === "todos" ? "todos" : Number(valor) as StatusContaPagar); setPaginaAtual(1); }} aria-label="Filtrar por status" className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10">
                <option value="todos">Todas</option><option value={StatusContaPagar.Pendente}>Pendente</option><option value={StatusContaPagar.Quitado}>Quitada</option>
              </select>
            </label>

            <label className="text-xs font-medium text-[var(--text-muted)]">
              Vencimento a partir de
              <input type="date" value={dataInicio} max={dataFim || undefined} onChange={(event) => { setDataInicio(event.target.value); setPaginaAtual(1); }} aria-label="Vencimento a partir de" className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10" />
            </label>

            <label className="text-xs font-medium text-[var(--text-muted)]">
              Vencimento até
              <input type="date" value={dataFim} min={dataInicio || undefined} onChange={(event) => { setDataFim(event.target.value); setPaginaAtual(1); }} aria-label="Vencimento até" className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10" />
            </label>

            <button type="button" onClick={limparFiltros} disabled={!possuiFiltros} className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50">
              <X size={16} /> Limpar filtros
            </button>
          </div>
        }
        loading={loading || buscaDebounced !== termoBusca.trim()}
        totalItems={totalRegistros}
        currentPage={paginaAtual}
        itemsPerPage={10}
        onPageChange={setPaginaAtual}
      >

        {contas.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ReceiptText size={40} className="mx-auto mb-3 text-[var(--text-muted)]" />
            <h2 className="font-semibold text-[var(--text-strong)]">{possuiFiltros ? "Nenhuma conta encontrada" : "Nenhuma conta a pagar cadastrada"}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">{possuiFiltros ? "Ajuste ou limpe os filtros para ampliar os resultados." : "Cadastre uma conta para acompanhar o vencimento e registrar a baixa."}</p>
            {possuiFiltros && <button type="button" onClick={limparFiltros} className="mt-4 text-sm font-semibold text-[var(--text-strong)] underline underline-offset-4">Limpar filtros</button>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-sm">
              <thead><tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]"><th className="px-5 py-3.5 font-medium">Fornecedor</th><th className="px-5 py-3.5 font-medium">Descrição</th><th className="px-5 py-3.5 font-medium">Valor</th><th className="px-5 py-3.5 font-medium">Vencimento</th><th className="px-5 py-3.5 font-medium">Situação</th><th className="px-5 py-3.5 text-right font-medium">Detalhes</th></tr></thead>
              <tbody>
                {contas.map((conta) => {
                  const diasAtraso = obterDiasEmAtraso(conta.dataVencimento);
                  const vencida = conta.status === StatusContaPagar.Pendente && diasAtraso > 0;
                  return <tr key={conta.id} role="button" tabIndex={0} aria-label={"Abrir resumo da conta " + conta.id} onClick={() => setContaResumoSelecionada(conta)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setContaResumoSelecionada(conta); } }} className="cursor-pointer border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70 focus:bg-[var(--surface-secondary)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-500">
                    <td className="max-w-56 px-5 py-4 font-semibold text-[var(--text-strong)]"><span className="block truncate">{conta.nomeFornecedor ?? "Fornecedor"}</span><span className="mt-1 block text-xs font-normal text-[var(--text-muted)]">Conta #{conta.id}</span></td>
                    <td className="max-w-sm px-5 py-4 text-[var(--text)]"><span className="block truncate">{conta.descricao}</span></td>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-[var(--text-strong)]">{formatarMoeda(conta.valor)}</td>
                    <td className="whitespace-nowrap px-5 py-4"><span className={vencida ? "font-semibold text-red-600 dark:text-red-300" : "text-[var(--text)]"}>{formatarData(conta.dataVencimento)}</span>{vencida && <span className="mt-1 block text-xs text-red-600 dark:text-red-300">Vencida há {diasAtraso} dia(s)</span>}</td>
                    <td className="px-5 py-4"><span className={["inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", conta.status === StatusContaPagar.Quitado ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" : vencida ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"].join(" ")}>{vencida ? "Vencida" : obterStatusTexto(conta.status)}</span></td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-semibold text-[var(--text-muted)]">Ver resumo <span aria-hidden="true">→</span></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}

      </CrudPage>

      <ResumoContaFinanceiraModal
        aberto={contaResumoSelecionada !== null}
        tipo="pagar"
        conta={contaResumoSelecionada}
        onClose={() => setContaResumoSelecionada(null)}
        onHistorico={(conta) => { setContaResumoSelecionada(null); setContaHistoricoSelecionada(conta); }}
        onAcao={(conta) => { setContaResumoSelecionada(null); setContaSelecionada(conta); }}
      />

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
