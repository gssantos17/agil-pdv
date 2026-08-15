import {
  Building2,
  Building,
  PencilLine,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { CrudPage } from "../components/crud/CrudPage";
import { EditarFornecedorModal } from "../feature/fornecedor/components/EditarFornecedorModal";
import { NovoFornecedorModal } from "../feature/fornecedor/components/NovoFornecedorModal";
import { fornecedorService } from "../services/fornecedorService";

import type { Fornecedor } from "../types";

const ITENS_POR_PAGINA = 10;

export function FornecedoresPage() {
  const [busca, setBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [fornecedoresFiltrados, setFornecedoresFiltrados] = useState<Fornecedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState<Fornecedor | null>(null);

  useEffect(() => {
    async function carregarFornecedores() {
      try {
        setLoading(true);

        const resultado = await fornecedorService.listar();

        const filtrados = (resultado ?? []).filter((fornecedor) => {
          const textoBusca = busca.trim().toLowerCase();

          if (!textoBusca) {
            return true;
          }

          return [
            fornecedor.nomeFantasia,
            fornecedor.razaoSocial,
            fornecedor.contatoVendedor ?? "",
            fornecedor.telefone ?? "",
            fornecedor.cnpj ?? "",
          ]
            .join(" ")
            .toLowerCase()
            .includes(textoBusca);
        });

        setFornecedoresFiltrados(filtrados);
        setTotalRegistros(filtrados.length);
        const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
        const fim = inicio + ITENS_POR_PAGINA;

        setFornecedores(filtrados.slice(inicio, fim));
      } catch (error) {
        console.error("Erro ao carregar fornecedores:", error);
        toast.error("Não foi possível carregar os fornecedores.");
        setFornecedores([]);
        setTotalRegistros(0);
      } finally {
        setLoading(false);
      }
    }

    void carregarFornecedores();
  }, [busca, paginaAtual]);

  const resumo = useMemo(() => {
    const comContato = fornecedoresFiltrados.filter(
      (fornecedor) => Boolean(fornecedor.contatoVendedor || fornecedor.telefone)
    ).length;

    return {
      total: totalRegistros,
      comContato,
    };
  }, [fornecedoresFiltrados, totalRegistros]);

  function limparFiltros() {
    setBusca("");
    setPaginaAtual(1);
  }

  function handleFornecedorCadastrado(fornecedor: Fornecedor) {
    setModalNovoAberto(false);
    setPaginaAtual(1);
    setFornecedoresFiltrados((itensAtuais) => [fornecedor, ...itensAtuais]);
    setTotalRegistros((valorAtual) => valorAtual + 1);
    setFornecedores((itensAtuais) => [fornecedor, ...itensAtuais].slice(0, ITENS_POR_PAGINA));
    toast.success("Fornecedor cadastrado com sucesso.");
  }

  function handleFornecedorAtualizado(fornecedorAtualizado: Fornecedor) {
    setFornecedoresFiltrados((itensAtuais) =>
      itensAtuais.map((fornecedor) =>
        fornecedor.id === fornecedorAtualizado.id ? fornecedorAtualizado : fornecedor
      )
    );
    setFornecedores((itensAtuais) =>
      itensAtuais.map((fornecedor) =>
        fornecedor.id === fornecedorAtualizado.id ? fornecedorAtualizado : fornecedor
      )
    );
    setFornecedorSelecionado(null);
    toast.success("Fornecedor atualizado com sucesso.");
  }

  const summaryCards = [
    {
      label: "Total",
      value: resumo.total,
      hint: "Fornecedores cadastrados",
      icon: Building2,
      tone: "default" as const,
    },
    {
      label: "Com contato",
      value: resumo.comContato,
      hint: "Com vendedor ou telefone",
      icon: ShieldCheck,
      tone: "emerald" as const,
    },
  ];

  const filters = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">Buscar fornecedor</span>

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
          placeholder="Buscar por nome fantasia, razão social, CNPJ ou contato"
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
      <Building
        size={44}
        className="mb-4 text-[var(--text-muted)]"
      />

      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
        Nenhum fornecedor encontrado
      </h2>

      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Tente ajustar a busca ou cadastre um novo fornecedor para começar.
      </p>
    </>
  );

  return (
    <CrudPage
      title="Fornecedores"
      description="Gerencie os dados dos fornecedores usados nas compras e no cadastro de produtos."
      primaryAction={
        <button
          type="button"
          onClick={() => setModalNovoAberto(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <Plus size={17} />
          Novo fornecedor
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
              <th className="px-4 py-3 font-medium">Fornecedor</th>
              <th className="px-4 py-3 font-medium">Contato</th>
              <th className="px-4 py-3 font-medium">Telefone</th>
              <th className="px-4 py-3 font-medium">CNPJ</th>
              <th className="px-4 py-3 text-center font-medium">Ações</th>
            </tr>
          </thead>

          <tbody>
            {fornecedores.map((fornecedor) => (
              <tr
                key={fornecedor.id}
                className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70"
              >
                <td className="px-4 py-4">
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                      {fornecedor.nomeFantasia}
                    </strong>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      {fornecedor.razaoSocial}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-4 text-sm text-[var(--text)]">
                  {fornecedor.contatoVendedor || "—"}
                </td>

                <td className="px-4 py-4 text-sm text-[var(--text)]">
                  {fornecedor.telefone || "—"}
                </td>

                <td className="px-4 py-4 text-sm text-[var(--text)]">
                  {fornecedor.cnpj || "—"}
                </td>

                <td className="px-4 py-4">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFornecedorSelecionado(fornecedor)}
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

      <NovoFornecedorModal
        aberto={modalNovoAberto}
        onClose={() => setModalNovoAberto(false)}
        onFornecedorCadastrado={handleFornecedorCadastrado}
      />

      <EditarFornecedorModal
        aberto={fornecedorSelecionado !== null}
        fornecedor={fornecedorSelecionado}
        onClose={() => setFornecedorSelecionado(null)}
        onFornecedorAtualizado={handleFornecedorAtualizado}
      />
    </CrudPage>
  );
}
