import { Plus, Users } from "lucide-react";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { EditarUsuarioModal } from "../../feature/usuario/components/EditarUsuarioModal";
import { NovoUsuarioModal } from "../../feature/usuario/components/NovoUsuarioModal";
import { useUsuarios } from "../../feature/usuario/hooks/useUsuarios";

import { ConfirmarStatusUsuarioModal } from "./components/ConfirmarStatusUsuarioModal";
import { UsuariosFiltros } from "./components/UsuariosFiltros";
import { UsuariosTabela } from "./components/UsuariosTabela";

export function UsuariosPage() {
  const {
    busca,
    setBusca,
    perfilFiltro,
    setPerfilFiltro,
    paginaAtual,
    setPaginaAtual,
    usuarios,
    loading,
    totalRegistros,
    modalNovoAberto,
    setModalNovoAberto,
    usuarioSelecionado,
    setUsuarioSelecionado,
    usuarioStatusSelecionado,
    setUsuarioStatusSelecionado,
    summaryCards,
    limparFiltros,
    handleUsuarioCadastrado,
    handleUsuarioAtualizado,
    abrirConfirmacaoStatus,
    confirmarStatusUsuario,
    itensPorPagina,
  } = useUsuarios();

  const emptyState = (
    <>
      <Users size={44} className="mb-4 text-[var(--text-muted)]" />

      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
        Nenhum usuário encontrado
      </h2>

      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Tente ajustar a busca ou cadastre um novo usuário para começar.
      </p>
    </>
  );

  return (
    <>
      <CrudPage
        title="Usuários"
        description="Gerencie acessos, perfis e status dos usuários do sistema."
        primaryAction={
          <button
            type="button"
            onClick={() => setModalNovoAberto(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <Plus size={17} />
            Novo usuário
          </button>
        }
        summaryCards={summaryCards}
        filters={
          <UsuariosFiltros
            busca={busca}
            perfilFiltro={perfilFiltro}
            onBuscaChange={(valor) => {
              setBusca(valor);
              setPaginaAtual(1);
            }}
            onPerfilChange={(valor) => {
              setPerfilFiltro(valor);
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
        <UsuariosTabela
          usuarios={usuarios}
          onEditar={setUsuarioSelecionado}
          onToggleStatus={abrirConfirmacaoStatus}
        />
      </CrudPage>

      <NovoUsuarioModal
        aberto={modalNovoAberto}
        onClose={() => setModalNovoAberto(false)}
        onUsuarioCadastrado={handleUsuarioCadastrado}
      />

      <EditarUsuarioModal
        aberto={Boolean(usuarioSelecionado)}
        usuario={usuarioSelecionado}
        onClose={() => setUsuarioSelecionado(null)}
        onUsuarioAtualizado={handleUsuarioAtualizado}
      />

      <ConfirmarStatusUsuarioModal
        aberto={usuarioStatusSelecionado !== null}
        usuario={usuarioStatusSelecionado?.usuario ?? null}
        novoStatus={usuarioStatusSelecionado?.novoStatus ?? false}
        onClose={() => setUsuarioStatusSelecionado(null)}
        onConfirm={() => void confirmarStatusUsuario()}
      />
    </>
  );
}
