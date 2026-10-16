import { Box, Plus } from "lucide-react";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { ConfirmStatusModal } from "../../components/ModalConfirmacaoStatus";
import { EditarProdutoModal } from "../../feature/produto/components/EditarProdutoModal";
import { MovimentarEstoqueModal } from "../../feature/produto/components/MovimentarEstoqueModal";
import { NovoProdutoModal } from "../../feature/produto/components/NovoProdutoModal";
import { useProdutos } from "../../feature/produto/hooks/useProdutos";
import { useAuthStore } from "../../feature/auth/store/auth-store";
import { PerfilUsuario } from "../../types";

import { ProdutosFiltros } from "./components/ProdutosFiltros";
import { ProdutosTabela } from "./components/ProdutosTabela";

export function ProdutosPage() {
  const ehAdministrador = useAuthStore(
    (state) => state.usuario?.perfil === PerfilUsuario.Administrador
  );

  const {
    busca,
    setBusca,
    categoriaId,
    setCategoriaId,
    statusFiltro,
    setStatusFiltro,
    paginaAtual,
    setPaginaAtual,
    produtos,
    loading,
    totalRegistros,
    categorias,
    categoriasOpcoes,
    summaryCards,
    modalNovoProdutoAberto,
    setModalNovoProdutoAberto,
    produtoSelecionado,
    setProdutoSelecionado,
    produtoStatusSelecionado,
    setProdutoStatusSelecionado,
    produtoEstoqueSelecionado,
    setProdutoEstoqueSelecionado,
    limparFiltros,
    handleProdutoCadastrado,
    handleProdutoAtualizado,
    handleEstoqueAtualizado,
    abrirConfirmacaoStatus,
    confirmarStatusProduto,
    itensPorPagina,
  } = useProdutos();

  const emptyState = (
    <>
      <Box size={44} className="mb-4 text-[var(--text-muted)]" />

      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
        Nenhum produto encontrado
      </h2>

      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Tente ajustar a busca, a categoria ou o filtro de status.
      </p>
    </>
  );

  return (
    <>
      <CrudPage
        title="Produtos"
        description="Gerencie o catálogo, o estoque e os preços."
        primaryAction={ehAdministrador ? (
          <button
            type="button"
            onClick={() => setModalNovoProdutoAberto(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <Plus size={17} />
            Novo produto
          </button>
        ) : undefined}
        summaryCards={summaryCards}
        filters={
          <ProdutosFiltros
            busca={busca}
            categoriaId={categoriaId}
            statusFiltro={statusFiltro}
            categorias={categoriasOpcoes}
            onBuscaChange={(valor) => {
              setBusca(valor);
              setPaginaAtual(1);
            }}
            onCategoriaChange={(valor) => {
              setCategoriaId(valor);
              setPaginaAtual(1);
            }}
            onStatusChange={(valor) => {
              setStatusFiltro(valor);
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
        <ProdutosTabela
          produtos={produtos}
          loading={loading}
          podeGerenciar={ehAdministrador}
          onEditar={ehAdministrador ? setProdutoSelecionado : undefined}
          onAlterarStatus={ehAdministrador ? abrirConfirmacaoStatus : undefined}
          onAtualizarEstoque={ehAdministrador ? setProdutoEstoqueSelecionado : undefined}
          onDetalhes={ehAdministrador ? setProdutoSelecionado : undefined}
        />
      </CrudPage>

      <NovoProdutoModal
        aberto={ehAdministrador && modalNovoProdutoAberto}
        onClose={() => setModalNovoProdutoAberto(false)}
        categorias={categorias}
        onProdutoCadastrado={handleProdutoCadastrado}
      />

      <EditarProdutoModal
        aberto={ehAdministrador && produtoSelecionado !== null}
        produto={produtoSelecionado}
        onClose={() => setProdutoSelecionado(null)}
        categorias={categorias}
        onProdutoAtualizado={handleProdutoAtualizado}
      />

      <ConfirmStatusModal
        aberto={ehAdministrador && produtoStatusSelecionado !== null}
        titulo={produtoStatusSelecionado?.novoStatus ? "Ativar produto" : "Desativar produto"}
        descricao={
          produtoStatusSelecionado?.novoStatus
            ? "Disponibilize este produto novamente para venda."
            : "Impede que este produto continue sendo vendido até ser reativado."
        }
        entidade={produtoStatusSelecionado?.produto.nome ?? "Produto"}
        statusAtual={produtoStatusSelecionado?.produto.ativo ? "Ativo" : "Inativo"}
        proximoStatus={produtoStatusSelecionado?.novoStatus ? "Ativo" : "Inativo"}
        statusAtualAtivo={Boolean(produtoStatusSelecionado?.produto.ativo)}
        proximoStatusAtivo={Boolean(produtoStatusSelecionado?.novoStatus)}
        onClose={() => setProdutoStatusSelecionado(null)}
        onConfirm={() => void confirmarStatusProduto()}
      />

      <MovimentarEstoqueModal
        aberto={ehAdministrador && produtoEstoqueSelecionado !== null}
        produto={produtoEstoqueSelecionado}
        onClose={() => setProdutoEstoqueSelecionado(null)}
        onEstoqueAtualizado={handleEstoqueAtualizado}
      />
    </>
  );
}
