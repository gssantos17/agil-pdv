import {
  BadgeDollarSign,
  Building2,
  PencilLine,
  Plus,
  Search,
  UserRound,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { CrudPage } from "../components/crud/CrudPage";
import { EditarClienteModal } from "../feature/cliente/components/EditarClienteModal";
import { MovimentarSaldoClienteModal } from "../feature/cliente/components/MovimentarSaldoClienteModal";
import { NovoClienteModal } from "../feature/cliente/components/NovoClienteModal";
import { ResumoClienteModal } from "../feature/cliente/components/ResumoClienteModal";
import { MovimentacoesClienteModal } from "../feature/cliente/components/MovimentacoesClienteModal";
import { clienteService } from "../services/clienteService";

import type { Cliente } from "../types";

const ITENS_POR_PAGINA = 10;

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarCpfCnpj(valor?: string | null) {
  if (!valor) {
    return "Sem documento";
  }

  const apenasDigitos = valor.replace(/\D/g, "");

  if (apenasDigitos.length === 11) {
    return apenasDigitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }

  if (apenasDigitos.length === 14) {
    return apenasDigitos.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  }

  return valor;
}

function formatarTelefone(valor?: string | null) {
  if (!valor) {
    return "—";
  }

  const apenasDigitos = valor.replace(/\D/g, "");

  if (apenasDigitos.length === 10) {
    return apenasDigitos.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }

  if (apenasDigitos.length === 11) {
    return apenasDigitos.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }

  return valor;
}

export function ClientesPage() {
  const [busca, setBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clientesFiltrados, setClientesFiltrados] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(null);
  const [clienteResumo, setClienteResumo] = useState<Cliente | null>(null);
  const [mostrarMovimentacoes, setMostrarMovimentacoes] = useState<Cliente | null>(null);
  const [movimentacaoCliente, setMovimentacaoCliente] = useState<Cliente | null>(null);

  useEffect(() => {
    async function carregarClientes() {
      const termoBusca = busca.trim();
      try {
        setLoading(true);

        if (!termoBusca) {
          const response = await clienteService.listar({ pagina: paginaAtual, limite: ITENS_POR_PAGINA });

          setClientesFiltrados(response.dados);
          setTotalRegistros(response.totalRegistros);
          setClientes(response.dados);
        } else {
          const resultado = await clienteService.buscar(termoBusca);

          const filtrados = (resultado ?? []).filter((cliente) => {
            const textoBusca = termoBusca.toLowerCase();

            return [
              cliente.nome,
              cliente.apelido ?? "",
              cliente.telefone ?? "",
              cliente.cpfCnpj ?? "",
            ]
              .join(" ")
              .toLowerCase()
              .includes(textoBusca);
          });

          setClientesFiltrados(filtrados);
          setTotalRegistros(filtrados.length);

          const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
          const fim = inicio + ITENS_POR_PAGINA;

          setClientes(filtrados.slice(inicio, fim));
        }
      } catch (error) {
        console.error("Erro ao carregar clientes:", error);
        toast.error("Não foi possível carregar os clientes.");
        setClientes([]);
        setClientesFiltrados([]);
        setTotalRegistros(0);
      } finally {
        setLoading(false);
      }
    }

    void carregarClientes();
  }, [busca, paginaAtual]);

  const resumo = useMemo(() => {
    const comCredito = clientesFiltrados.filter(
      (cliente) => cliente.limiteCredito > 0
    ).length;

    const saldoDevedor = clientesFiltrados.reduce(
      (total, cliente) => total + cliente.saldoDevedor,
      0
    );

    const saldoDisponivel = clientesFiltrados.reduce(
      (total, cliente) => total + cliente.saldoDisponivel,
      0
    );

    return {
      total: totalRegistros,
      comCredito,
      saldoDevedor,
      saldoDisponivel,
    };
  }, [clientesFiltrados, totalRegistros]);

  function limparFiltros() {
    setBusca("");
    setPaginaAtual(1);
  }

  function handleClienteCadastrado(cliente: Cliente) {
    setModalNovoAberto(false);
    setPaginaAtual(1);
    setClientesFiltrados((itensAtuais) => [cliente, ...itensAtuais]);
    setTotalRegistros((valorAtual) => valorAtual + 1);
    setClientes((itensAtuais) => [cliente, ...itensAtuais].slice(0, ITENS_POR_PAGINA));
    toast.success("Cliente cadastrado com sucesso.");
  }

  function handleClienteAtualizado(clienteAtualizado: Cliente) {
    setClientesFiltrados((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClientes((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClienteSelecionado(null);
    toast.success("Cliente atualizado com sucesso.");
  }

  function handleMovimentacaoCliente(clienteAtualizado: Cliente) {
    setClientesFiltrados((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClientes((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClienteResumo(clienteAtualizado);
    setMovimentacaoCliente(null);
    toast.success("Saldo atualizado com sucesso.");
  }

  const summaryCards = [
    {
      label: "Total",
      value: resumo.total,
      hint: "Clientes cadastrados",
      icon: UserRound,
      tone: "default" as const,
    },
    {
      label: "Com crédito",
      value: resumo.comCredito,
      hint: "Com limite liberado",
      icon: BadgeDollarSign,
      tone: "emerald" as const,
    },
    {
      label: "Saldo em aberto",
      value: formatadorMoeda.format(resumo.saldoDevedor),
      hint: "Total em aberto",
      icon: Building2,
      tone: "amber" as const,
    },
  ];

  const filters = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">Buscar cliente</span>

        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
        />

        <input
          type="search"
          value={busca}
          onChange={(event) => {
            setBusca(event.target.value);
            setPaginaAtual(1);
          }}
          placeholder="Buscar por nome, apelido, telefone ou CPF/CNPJ"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
        />
      </label>

      <button
        type="button"
        onClick={limparFiltros}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
      >
        Limpar
      </button>
    </div>
  );

  const emptyState = (
    <>
      <UserRound
        size={44}
        className="mb-4 text-[var(--text-muted)]"
      />

      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
        {busca.trim() ? "Nenhum cliente encontrado" : "Busque por clientes"}
      </h2>

      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        {busca.trim()
          ? "Tente outro termo de busca ou cadastre um novo cliente para começar."
          : "Digite um nome, apelido, telefone ou CPF/CNPJ para localizar clientes."}
      </p>
    </>
  );

  return (
    <CrudPage
      title="Clientes"
      description="Gerencie os clientes, limites de crédito e o relacionamento comercial."
      primaryAction={
        <button
          type="button"
          onClick={() => setModalNovoAberto(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <Plus size={17} />
          Novo cliente
        </button>
      }
      summaryCards={summaryCards}
      filters={filters}
      loading={loading}
      emptyState={emptyState}
      totalItems={totalRegistros}
      currentPage={paginaAtual}
      itemsPerPage={ITENS_POR_PAGINA}
      onPageChange={setPaginaAtual}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead>
            <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Contato</th>
              <th className="px-4 py-3 text-center font-medium">Ações</th>
            </tr>
          </thead>

          <tbody>
            {clientes.map((cliente) => (
                <tr
                  key={cliente.id}
                  className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70"
                >
                  <td className="px-4 py-4">
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                        {cliente.nome}
                      </strong>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {cliente.apelido ? (
                          <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                            {cliente.apelido}
                          </span>
                        ) : (
                          <span className="rounded-full border border-dashed border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                            Sem apelido
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-sm text-[var(--text)]">
                    <div className="space-y-1">
                      <div className="font-medium text-[var(--text-strong)]">
                        {formatarTelefone(cliente.telefone)}
                      </div>
                      <div className="text-[var(--text-muted)]">
                        {formatarCpfCnpj(cliente.cpfCnpj)}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setClienteResumo(cliente)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                      >
                        Resumo
                      </button>

                      <button
                        type="button"
                        onClick={() => setClienteSelecionado(cliente)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                      >
                        <PencilLine size={12} />
                        Editar
                      </button>
                    </div>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ResumoClienteModal
        aberto={clienteResumo !== null}
        cliente={clienteResumo}
        onClose={() => setClienteResumo(null)}
        onEditar={() => {
          if (clienteResumo) {
            setClienteSelecionado(clienteResumo);
          }
        }}
        onMovimentarSaldo={() => {
          if (clienteResumo) {
            setMovimentacaoCliente(clienteResumo);
            setClienteResumo(null);
          }
        }}
        onVerMovimentacoes={() => {
          if (clienteResumo) {
            setMostrarMovimentacoes(clienteResumo);
            setClienteResumo(null);
          }
        }}
      />

      <MovimentarSaldoClienteModal
        aberto={movimentacaoCliente !== null}
        cliente={movimentacaoCliente}
        onClose={() => setMovimentacaoCliente(null)}
        onMovimentado={handleMovimentacaoCliente}
      />

      <MovimentacoesClienteModal
        aberto={mostrarMovimentacoes !== null}
        cliente={mostrarMovimentacoes}
        onClose={() => setMostrarMovimentacoes(null)}
      />

      <NovoClienteModal
        aberto={modalNovoAberto}
        onClose={() => setModalNovoAberto(false)}
        onClienteCadastrado={handleClienteCadastrado}
      />

      <EditarClienteModal
        aberto={clienteSelecionado !== null}
        cliente={clienteSelecionado}
        onClose={() => setClienteSelecionado(null)}
        onClienteAtualizado={handleClienteAtualizado}
      />
    </CrudPage>
  );
}
