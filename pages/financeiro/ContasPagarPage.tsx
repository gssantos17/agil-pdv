import { ArrowUpRight, BanknoteArrowDown, Plus, ReceiptText, Search } from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import { toast } from "sonner";

import { CrudPage } from "../../components/crud/PaginaCrud";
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
  const [termoBuscaFornecedor, setTermoBuscaFornecedor] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusContaPagar | "todos">("todos");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalNovaAberta, setModalNovaAberta] = useState(false);
  const [contaSelecionada, setContaSelecionada] = useState<ContaPagar | null>(null);
  const [contaHistoricoSelecionada, setContaHistoricoSelecionada] = useState<ContaPagar | null>(null);

  const contasFiltradas = useMemo(() => contas, [contas]);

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
    async function carregarContas() {
      try {
        setLoading(true);

        const response = await financeiroService.listarContasPagar({
          pagina: paginaAtual,
          limite: 10,
          busca: termoBuscaFornecedor.trim() || undefined,
          status: statusFiltro === "todos" ? undefined : statusFiltro,
          dataInicio: dataInicio || undefined,
          dataFim: dataFim || undefined,
        });

        setContas(response.dados ?? []);
        setTotalRegistros(response.totalRegistros ?? 0);
      } catch (error) {
        console.error("Erro ao carregar contas a pagar:", error);
        toast.error("Não foi possível carregar as contas a pagar.");
        setContas([]);
        setTotalRegistros(0);
      } finally {
        setLoading(false);
      }
    }

    void carregarContas();
  }, [paginaAtual, termoBuscaFornecedor, statusFiltro, dataInicio, dataFim]);

  const resumo = useMemo(() => {
    const pendentes = contas.filter((conta) => conta.status === StatusContaPagar.Pendente).length;
    const quitadas = contas.filter((conta) => conta.status === StatusContaPagar.Quitado).length;
    const valorTotal = contas.reduce((total, conta) => total + conta.valor, 0);

    return {
      total: totalRegistros || contas.length,
      pendentes,
      quitadas,
      valorTotal,
    };
  }, [contas, totalRegistros]);

  const summaryCards = [
    {
      label: "Total",
      value: resumo.total,
      hint: "Contas registradas",
      icon: ReceiptText,
      tone: "default" as const,
    },
    {
      label: "Pendentes",
      value: resumo.pendentes,
      hint: "A pagar",
      icon: ArrowUpRight,
      tone: "amber" as const,
    },
    {
      label: "Quitadas",
      value: resumo.quitadas,
      hint: "Baixadas",
      icon: BanknoteArrowDown,
      tone: "emerald" as const,
    },
    {
      label: "Valor total",
      value: formatarMoeda(resumo.valorTotal),
      hint: "Dívida registrada",
      icon: BanknoteArrowDown,
      tone: "red" as const,
    },
  ];

  function handleNovaConta(criada: ContaPagar) {
    setContas((atual) => [criada, ...atual]);
    setModalNovaAberta(false);
  }

  function handleBaixaRegistrada(contaAtualizada: ContaPagar) {
    setContas((atual) =>
      atual.map((conta) => (conta.id === contaAtualizada.id ? contaAtualizada : conta))
    );
    setContaSelecionada(null);
    toast.success("Baixa registrada com sucesso.");
  }

  const emptyState = (
    <>
      <ReceiptText size={44} className="mb-4 text-[var(--text-muted)]" />
      <h2 className="text-lg font-semibold text-[var(--text-strong)]">Nenhuma conta a pagar</h2>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Ainda não há pendência cadastrada para o fornecedor selecionado.
      </p>
    </>
  );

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
          <div className="w-full max-w-lg">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={termoBuscaFornecedor}
                onChange={(event) => setTermoBuscaFornecedor(event.target.value)}
                placeholder="Buscar conta por fornecedor ou descrição"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              />
            </div>
          </div>
        }
        loading={loading}
        emptyState={emptyState}
        totalItems={contasFiltradas.length}
        currentPage={1}
        itemsPerPage={10}
        onPageChange={() => undefined}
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
              {contasFiltradas.map((conta) => (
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
