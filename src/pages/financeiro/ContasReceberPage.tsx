import { ArrowDownLeft, CircleDollarSign, Plus, ReceiptText, Search } from "lucide-react";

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
  const [loading, setLoading] = useState(true);
  const [modalNovaAberta, setModalNovaAberta] = useState(false);
  const [contaSelecionada, setContaSelecionada] = useState<ContaReceber | null>(null);
  const [contaHistoricoSelecionada, setContaHistoricoSelecionada] = useState<ContaReceber | null>(null);
  const buscaDebounced = useDebouncedValue(termoBuscaCliente.trim(), 300);

  const contasFiltradas = useMemo(() => contas, [contas]);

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
  }, [paginaAtual, termoBuscaCliente, buscaDebounced, statusFiltro, dataInicio, dataFim]);

  const resumo = useMemo(() => {
    const pendentes = contas.filter(
      (conta) => conta.status === StatusContaReceber.Pendente || conta.status === StatusContaReceber.Parcial
    ).length;

    const quitadas = contas.filter((conta) => conta.status === StatusContaReceber.Quitado).length;
    const valorEmAberto = contas.reduce((total, conta) => total + conta.saldoDevedor, 0);
    const valorPago = contas.reduce((total, conta) => total + conta.valorPago, 0);

    return {
      total: totalRegistros || contas.length,
      pendentes,
      quitadas,
      valorEmAberto,
      valorPago,
    };
  }, [contas, totalRegistros]);

  const summaryCards = [
    {
      label: "Total",
      value: resumo.total,
      hint: "Contas cadastradas",
      icon: ReceiptText,
      tone: "default" as const,
    },
    {
      label: "Pendentes",
      value: resumo.pendentes,
      hint: "Aguardando pagamento",
      icon: ArrowDownLeft,
      tone: "amber" as const,
    },
    {
      label: "Valor em aberto",
      value: formatarMoeda(resumo.valorEmAberto),
      hint: "Saldo devedor total",
      icon: CircleDollarSign,
      tone: "red" as const,
    },
    {
      label: "Recebido",
      value: formatarMoeda(resumo.valorPago),
      hint: "Valor já pago",
      icon: CircleDollarSign,
      tone: "emerald" as const,
    },
  ];

  function handleNovaConta(criada: ContaReceber) {
    setContas((atual) => [criada, ...atual]);
    setModalNovaAberta(false);
  }

  function handlePagamentoRegistrado(contaAtualizada: ContaReceber) {
    setContas((atual) =>
      atual.map((conta) => (conta.id === contaAtualizada.id ? contaAtualizada : conta))
    );
    setContaSelecionada(null);
    toast.success("Pagamento registrado com sucesso.");
  }

  const emptyState = (
    <>
      <ReceiptText size={44} className="mb-4 text-[var(--text-muted)]" />
      <h2 className="text-lg font-semibold text-[var(--text-strong)]">Nenhuma conta a receber</h2>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Ainda não há cobrança cadastrada para o cliente selecionado.
      </p>
    </>
  );

  return (
    <>
      <CrudPage
        title="Contas a receber"
        description="Acompanhe recebimentos, parcelas e pagamentos de clientes."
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
          <div className="grid gap-3 md:grid-cols-[1.5fr_0.9fr_0.9fr_0.9fr]">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={termoBuscaCliente}
                onChange={(event) => {
                  setTermoBuscaCliente(event.target.value);
                  setPaginaAtual(1);
                }}
                placeholder="Buscar cliente ou descrição"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              />
            </div>

            <select
              value={statusFiltro}
              onChange={(event) => {
                setStatusFiltro(event.target.value as StatusContaReceber | "todos");
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            >
              <option value="todos">Todos os status</option>
              <option value={String(StatusContaReceber.Pendente)}>Pendente</option>
              <option value={String(StatusContaReceber.Parcial)}>Parcial</option>
              <option value={String(StatusContaReceber.Quitado)}>Quitado</option>
              <option value={String(StatusContaReceber.Cancelada)}>Cancelada</option>
            </select>

            <input
              type="date"
              value={dataInicio}
              onChange={(event) => {
                setDataInicio(event.target.value);
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />

            <input
              type="date"
              value={dataFim}
              onChange={(event) => {
                setDataFim(event.target.value);
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />
          </div>
        }
        loading={loading || buscaDebounced !== termoBuscaCliente.trim()}
        emptyState={emptyState}
        totalItems={totalRegistros || contasFiltradas.length}
        currentPage={paginaAtual}
        itemsPerPage={10}
        onPageChange={setPaginaAtual}
      >
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Descrição</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">Pago</th>
                <th className="px-4 py-3 font-medium">Vencimento</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-center font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {contasFiltradas.map((conta) => (
                <tr key={conta.id} className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70">
                  <td className="px-4 py-4 font-medium text-[var(--text-strong)]">{conta.nomeCliente ?? "Cliente"}</td>
                  <td className="px-4 py-4 text-[var(--text)]">{conta.descricao}</td>
                  <td className="px-4 py-4 text-[var(--text-strong)] font-semibold">{formatarMoeda(conta.valorTotal)}</td>
                  <td className="px-4 py-4 text-[var(--text)]">{formatarMoeda(conta.valorPago)}</td>
                  <td className="px-4 py-4 text-[var(--text)]">{formatarData(conta.dataVencimento)}</td>
                  <td className="px-4 py-4">
                    <span
                      className={[
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                        conta.status === StatusContaReceber.Quitado
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                          : conta.status === StatusContaReceber.Cancelada
                            ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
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
                        disabled={conta.status === StatusContaReceber.Quitado || conta.status === StatusContaReceber.Cancelada}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Registrar pagamento
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CrudPage>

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
