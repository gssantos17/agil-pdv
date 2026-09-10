import { Building, Plus } from "lucide-react";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { EditarFornecedorModal } from "../../feature/fornecedor/components/EditarFornecedorModal";
import { NovoFornecedorModal } from "../../feature/fornecedor/components/NovoFornecedorModal";
import { useFornecedores } from "../../feature/fornecedor/hooks/useFornecedores";

import { FornecedoresFiltros } from "./components/FornecedoresFiltros";
import { FornecedoresTabela } from "./components/FornecedoresTabela";

export function FornecedoresPage() {
  const {
    busca,
    setBusca,
    paginaAtual,
    setPaginaAtual,
    fornecedores,
    loading,
    totalRegistros,
    modalNovoAberto,
    setModalNovoAberto,
    fornecedorSelecionado,
    setFornecedorSelecionado,
    summaryCards,
    limparFiltros,
    handleFornecedorCadastrado,
    handleFornecedorAtualizado,
    itensPorPagina,
  } = useFornecedores();

  const emptyState = (
    <>
      <Building size={44} className="mb-4 text-[var(--text-muted)]" />

      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
        Nenhum fornecedor encontrado
      </h2>

      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Tente ajustar a busca ou cadastre um novo fornecedor para começar.
      </p>
    </>
  );

  return (
    <>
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
        filters={
          <FornecedoresFiltros
            busca={busca}
            onBuscaChange={(valor) => {
              setBusca(valor);
              setPaginaAtual(1);
            }}
            onLimpar={limparFiltros}
          />
        }
        loading={loading}
        emptyState={emptyState}
        totalItems={totalRegistros}
        currentPage={paginaAtual}
        itemsPerPage={itensPorPagina}
        onPageChange={setPaginaAtual}
      >
        <FornecedoresTabela
          fornecedores={fornecedores}
          onEditar={(fornecedor) => setFornecedorSelecionado(fornecedor)}
        />
      </CrudPage>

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
    </>
  );
}
