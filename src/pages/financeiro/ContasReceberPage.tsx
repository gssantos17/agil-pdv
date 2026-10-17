import { ArrowDownLeft, CircleAlert, CircleDollarSign, Plus, ReceiptText, Search, X } from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import { toast } from "sonner";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { useAuthStore } from "../../feature/auth/store/auth-store";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { clienteService } from "../../services/clienteService";
import { financeiroService } from "../../services/financeiroService";
import {
  PerfilUsuario,
  StatusContaReceber,
  type Cliente,
  type ContaReceber,
} from "../../types";

import { HistoricoContaModal } from "./components/HistoricoContaModal";
import { NovaContaReceberModal } from "./components/NovaContaReceberModal";
import { RegistrarPagamentoModal } from "./components/RegistrarPagamentoModal";
import { ResumoContaFinanceiraModal } from "./components/ResumoContaFinanceiraModal";
import { formatarData, formatarMoeda, obterDiasEmAtraso } from "./formatadores";

const obterStatusTexto = (status: number) => {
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

export function ContasReceberPage() {
  const ehAdministrador = useAuthStore(
    (state) => state.usuario?.perfil === PerfilUsuario.Administrador
  );
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [contas, setContas] = useState<ContaReceber[]>([]);
  const [termoBuscaCliente, setTermoBuscaCliente] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusContaReceber | "todos">("todos");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [versaoAtualizacao, setVersaoAtualizacao] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalNovaAberta, setModalNovaAberta] = useState(false);
  const [contaSelecionada, setContaSelecionada] = useState<ContaReceber | null>(null);
  const [contaHistoricoSelecionada, setContaHistoricoSelecionada] = useState<ContaReceber | null>(null);
  const [contaResumoSelecionada, setContaResumoSelecionada] = useState<ContaReceber | null>(null);
  const buscaDebounced = useDebouncedValue(termoBuscaCliente.trim(), 300);

  useEffect(() => {
    async function carregarClientes() {
      try {
        const response = await clienteService.listar({ pagina: 1, limite: 200 });
        setClientes(response.dados ?? []);
      } catch (error) {
        console.error("Erro ao buscar clientes:", error);
        toast.error("Não foi possível carregar os clientes para o cadastro de contas.");
      }
    }

    void carregarClientes();
  }, []);

  useEffect(() => {
    let ativo = true;

    if (buscaDebounced !== termoBuscaCliente.trim()) {
      return () => {
        ativo = false;
      };
    }

    async function carregarContas() {
      try {
        setLoading(true);

        const response = await financeiroService.listarContasReceber({
          pagina: paginaAtual,
          limite: 10,
          busca: buscaDebounced || undefined,
          status: statusFiltro === "todos" ? undefined : statusFiltro,
          dataInicio: dataInicio || undefined,
          dataFim: dataFim || undefined,
        });

        if (!ativo) {
          return;
        }

        setContas(response.dados ?? []);
        setTotalRegistros(response.totalRegistros ?? 0);
      } catch (error) {
        if (!ativo) {
          return;
        }

        console.error("Erro ao carregar contas a receber:", error);
        toast.error("Não foi possível carregar as contas a receber.");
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
  }, [paginaAtual, termoBuscaCliente, buscaDebounced, statusFiltro, dataInicio, dataFim, versaoAtualizacao]);

  const resumo = useMemo(() => {
    const pendentes = contas.filter(
      (conta) => conta.status === StatusContaReceber.Pendente || conta.status === StatusContaReceber.Parcial
    ).length;

    const quitadas = contas.filter((conta) => conta.status === StatusContaReceber.Quitado).length;
    const contasEmAberto = contas.filter(
      (conta) => conta.status === StatusContaReceber.Pendente || conta.status === StatusContaReceber.Parcial
    );
    const valorEmAberto = contasEmAberto.reduce((total, conta) => total + conta.saldoDevedor, 0);
    const valorPago = contas.reduce((total, conta) => total + conta.valorPago, 0);
    const contasVencidas = contasEmAberto.filter(
      (conta) => conta.saldoDevedor > 0 && obterDiasEmAtraso(conta.dataVencimento) > 0
    );

    return {
      total: totalRegistros,
      pendentes,
      quitadas,
      valorEmAberto,
      valorPago,
      contasVencidas: contasVencidas.length,
      valorVencido: contasVencidas.reduce((total, conta) => total + conta.saldoDevedor, 0),
    };
  }, [contas, totalRegistros]);

  const summaryCards = [
    {
      label: "Resultados",
      value: resumo.total,
      hint: "Contas conforme os filtros",
      icon: ReceiptText,
      tone: "default" as const,
    },
    {
      label: "Saldo em aberto nesta página",
      value: formatarMoeda(resumo.valorEmAberto),
      hint: `${resumo.pendentes} conta(s) pendente(s) ou parcial(is)`,
      icon: ArrowDownLeft,
      tone: "amber" as const,
    },
    {
      label: "Vencidas nesta página",
      value: resumo.contasVencidas,
      hint: `${formatarMoeda(resumo.valorVencido)} em atraso`,
      icon: CircleAlert,
      tone: "red" as const,
    },
    {
      label: "Recebido nesta página",
      value: formatarMoeda(resumo.valorPago),
      hint: "Pagamentos registrados nas contas exibidas",
      icon: CircleDollarSign,
      tone: "emerald" as const,
    },
  ];

  function handleNovaConta() {
    setModalNovaAberta(false);
    setPaginaAtual(1);
    setVersaoAtualizacao((atual) => atual + 1);
  }

  function handlePagamentoRegistrado(contaAtualizada: ContaReceber) {
    setContas((atual) =>
      atual.map((conta) => (conta.id === contaAtualizada.id ? contaAtualizada : conta))
    );
    setContaSelecionada(null);
    toast.success("Pagamento registrado com sucesso.");
  }

  function limparFiltros() {
    setTermoBuscaCliente("");
    setStatusFiltro("todos");
    setDataInicio("");
    setDataFim("");
    setPaginaAtual(1);
  }

  const possuiFiltros = Boolean(
    termoBuscaCliente.trim() || statusFiltro !== "todos" || dataInicio || dataFim
  );

  return (
    <>
      <CrudPage
        title="Contas a receber"
        description="Acompanhe valores recebidos, saldos em aberto e vencimentos dos clientes."
        primaryAction={ehAdministrador ? (
          <button
            type="button"
            onClick={() => setModalNovaAberta(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <Plus size={17} />
            Nova conta
          </button>
        ) : undefined}
        summaryCards={summaryCards}
        filters={
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(12rem,1.2fr)_minmax(11rem,1fr)_minmax(11rem,1fr)_auto]">
            <label className="min-w-0 text-xs font-medium text-[var(--text-muted)]">
              Busca
              <span className="relative mt-1.5 block">
                <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="search" value={termoBuscaCliente} onChange={(event) => { setTermoBuscaCliente(event.target.value); setPaginaAtual(1); }} placeholder="Cliente ou descrição" aria-label="Buscar por cliente ou descrição" className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10" />
              </span>
            </label>

            <label className="text-xs font-medium text-[var(--text-muted)]">
              Situação
              <select value={statusFiltro} onChange={(event) => { setStatusFiltro(event.target.value as StatusContaReceber | "todos"); setPaginaAtual(1); }} aria-label="Filtrar por situação" className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10">
                <option value="todos">Todas</option><option value={String(StatusContaReceber.Pendente)}>Pendente</option><option value={String(StatusContaReceber.Parcial)}>Parcial</option><option value={String(StatusContaReceber.Quitado)}>Quitada</option><option value={String(StatusContaReceber.Cancelada)}>Cancelada</option>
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

            <button type="button" onClick={limparFiltros} disabled={!possuiFiltros} className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"><X size={16} />Limpar filtros</button>
          </div>
        }
        loading={loading || buscaDebounced !== termoBuscaCliente.trim()}
        totalItems={totalRegistros}
        currentPage={paginaAtual}
        itemsPerPage={10}
        onPageChange={setPaginaAtual}
      >

        {contas.length === 0 ? (
          <div className="mx-4 my-5 rounded-xl border border-dashed border-[var(--border)] px-5 py-10 text-center">
            <ReceiptText size={28} className="mx-auto text-[var(--text-muted)]" />
            <h3 className="mt-3 font-semibold text-[var(--text-strong)]">{possuiFiltros ? "Nenhuma conta encontrada" : "Nenhuma conta a receber cadastrada"}</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-muted)]">{possuiFiltros ? "Altere os filtros ou limpe a busca para ver outras contas." : "As contas vinculadas às vendas e os lançamentos cadastrados aparecerão aqui."}</p>
            {possuiFiltros && <button type="button" onClick={limparFiltros} className="mt-4 text-sm font-semibold text-[var(--text-strong)] underline underline-offset-4">Limpar filtros</button>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-sm">
              <thead><tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]"><th className="px-4 py-3 font-medium">Cliente</th><th className="px-4 py-3 font-medium">Descrição</th><th className="px-4 py-3 font-medium">Valor total</th><th className="px-4 py-3 font-medium">Saldo em aberto</th><th className="px-4 py-3 font-medium">Vencimento</th><th className="px-4 py-3 font-medium">Situação</th><th className="px-4 py-3 text-right font-medium">Detalhes</th></tr></thead>
              <tbody>
                {contas.map((conta) => {
                  const diasAtraso = obterDiasEmAtraso(conta.dataVencimento);
                  const emAberto = conta.status === StatusContaReceber.Pendente || conta.status === StatusContaReceber.Parcial;
                  const saldo = Math.max(0, conta.saldoDevedor);
                  const statusClass = conta.status === StatusContaReceber.Quitado ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" : conta.status === StatusContaReceber.Cancelada ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300" : emAberto && diasAtraso > 0 ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300";
                  return <tr key={conta.id} role="button" tabIndex={0} aria-label={"Abrir resumo da conta " + conta.id} onClick={() => setContaResumoSelecionada(conta)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setContaResumoSelecionada(conta); } }} className="cursor-pointer border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70 focus:bg-[var(--surface-secondary)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-500">
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-[var(--text-strong)]">{conta.nomeCliente ?? "Cliente"}<span className="mt-1 block text-xs font-normal text-[var(--text-muted)]">Conta #{conta.id}</span></td>
                    <td className="max-w-sm px-4 py-4 text-[var(--text)]"><span className="block truncate">{conta.descricao}</span></td>
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-[var(--text-strong)]">{formatarMoeda(conta.valorTotal)}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-[var(--text)]">{formatarMoeda(saldo)}{conta.valorPago > 0 && <span className="mt-1 block text-xs text-[var(--text-muted)]">Recebido: {formatarMoeda(conta.valorPago)}</span>}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-[var(--text)]">{formatarData(conta.dataVencimento)}{emAberto && diasAtraso > 0 && <span className="mt-1 block text-xs font-medium text-red-600 dark:text-red-400">Vencida há {diasAtraso} dias</span>}</td>
                    <td className="px-4 py-4"><span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + statusClass}>{obterStatusTexto(conta.status)}</span></td>
                    <td className="whitespace-nowrap px-4 py-4 text-right text-xs font-semibold text-[var(--text-muted)]">Ver resumo <span aria-hidden="true">→</span></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}

      </CrudPage>

      <ResumoContaFinanceiraModal
        aberto={contaResumoSelecionada !== null}
        tipo="receber"
        conta={contaResumoSelecionada}
        onClose={() => setContaResumoSelecionada(null)}
        onHistorico={(conta) => { setContaResumoSelecionada(null); setContaHistoricoSelecionada(conta); }}
        onAcao={(conta) => { setContaResumoSelecionada(null); setContaSelecionada(conta); }}
      />

      <NovaContaReceberModal
        aberto={ehAdministrador && modalNovaAberta}
        clientes={clientes}
        onClose={() => setModalNovaAberta(false)}
        onContaCriada={handleNovaConta}
      />

      <RegistrarPagamentoModal
        aberto={contaSelecionada !== null}
        conta={contaSelecionada}
        onClose={() => setContaSelecionada(null)}
        onPagamentoRegistrado={handlePagamentoRegistrado}
      />

      <HistoricoContaModal
        aberto={contaHistoricoSelecionada !== null}
        conta={contaHistoricoSelecionada}
        tipo="receber"
        onClose={() => setContaHistoricoSelecionada(null)}
      />
    </>
  );
}
