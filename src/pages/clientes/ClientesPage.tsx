import { Plus, UserRound } from "lucide-react";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { EditarClienteModal } from "../../feature/cliente/components/EditarClienteModal";
import { MovimentarSaldoClienteModal } from "../../feature/cliente/components/MovimentarSaldoClienteModal";
import { MovimentacoesClienteModal } from "../../feature/cliente/components/MovimentacoesClienteModal";
import { NovoClienteModal } from "../../feature/cliente/components/NovoClienteModal";
import { ResumoClienteModal } from "../../feature/cliente/components/ResumoClienteModal";
import { useClientes } from "../../feature/cliente/hooks/useClientes";
import { useAuthStore } from "../../feature/auth/store/auth-store";
import { PerfilUsuario } from "../../types";

import { ClientesFiltros } from "./components/ClientesFiltros";
import { ClientesTabela } from "./components/ClientesTabela";

export function ClientesPage() {
  const ehAdministrador = useAuthStore(
    (state) => state.usuario?.perfil === PerfilUsuario.Administrador
  );

  const {
    busca,
    setBusca,
    paginaAtual,
    setPaginaAtual,
    clientes,
    loading,
    totalRegistros,
    modalNovoAberto,
    setModalNovoAberto,
    clienteSelecionado,
    setClienteSelecionado,
    clienteResumo,
    setClienteResumo,
    mostrarMovimentacoes,
    setMostrarMovimentacoes,
    movimentacaoCliente,
    setMovimentacaoCliente,
    summaryCards,
    limparFiltros,
    handleClienteCadastrado,
    handleClienteAtualizado,
    handleMovimentacaoCliente,
    itensPorPagina,
  } = useClientes();

  const emptyState = (
    <>
      <UserRound size={44} className="mb-4 text-[var(--text-muted)]" />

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
    <>
      <CrudPage
        title="Clientes"
        description="Gerencie os clientes, limites de crédito e o relacionamento comercial."
        primaryAction={ehAdministrador ? (
          <button
            type="button"
            onClick={() => setModalNovoAberto(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <Plus size={17} />
            Novo cliente
          </button>
        ) : undefined}
        summaryCards={summaryCards}
        filters={
          <ClientesFiltros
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
        <ClientesTabela
          clientes={clientes}
          onResumo={(cliente) => setClienteResumo(cliente)}
          onEditar={ehAdministrador ? (cliente) => setClienteSelecionado(cliente) : undefined}
          ehAdministrador={ehAdministrador}
        />
      </CrudPage>

      <ResumoClienteModal
        aberto={clienteResumo !== null}
        cliente={clienteResumo}
        onClose={() => setClienteResumo(null)}
        onEditar={() => {
          if (ehAdministrador && clienteResumo) {
            setClienteSelecionado(clienteResumo);
          }
        }}
        onMovimentarSaldo={() => {
          if (ehAdministrador && clienteResumo) {
            setMovimentacaoCliente(clienteResumo);
            setClienteResumo(null);
          }
        }}
        onVerMovimentacoes={() => {
          if (ehAdministrador && clienteResumo) {
            setMostrarMovimentacoes(clienteResumo);
            setClienteResumo(null);
          }
        }}
        ehAdministrador={ehAdministrador}
      />

      <MovimentarSaldoClienteModal
        aberto={ehAdministrador && movimentacaoCliente !== null}
        cliente={movimentacaoCliente}
        onClose={() => setMovimentacaoCliente(null)}
        onMovimentado={handleMovimentacaoCliente}
      />

      <MovimentacoesClienteModal
        aberto={ehAdministrador && mostrarMovimentacoes !== null}
        cliente={mostrarMovimentacoes}
        onClose={() => setMostrarMovimentacoes(null)}
      />

      <NovoClienteModal
        aberto={ehAdministrador && modalNovoAberto}
        onClose={() => setModalNovoAberto(false)}
        onClienteCadastrado={handleClienteCadastrado}
      />

      <EditarClienteModal
        aberto={ehAdministrador && clienteSelecionado !== null}
        cliente={clienteSelecionado}
        onClose={() => setClienteSelecionado(null)}
        onClienteAtualizado={handleClienteAtualizado}
      />
    </>
  );
}
