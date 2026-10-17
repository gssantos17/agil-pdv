import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, PencilLine, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CrudPage } from "../../components/crud/PaginaCrud";
import { ModalBase } from "../../components/ModalBase";
import { useCategoriaStore } from "../../feature/categoria/store/categoria-store";
import { categoriaService } from "../../services/categoriaService";
import { obterMensagemErroApi } from "../../utils/api-error";
import type { Categoria } from "../../types";

export function CategoriasPage() {
  const categorias = useCategoriaStore((state) => state.categorias);
  const carregado = useCategoriaStore((state) => state.carregado);
  const loading = useCategoriaStore((state) => state.loading);
  const carregar = useCategoriaStore((state) => state.carregarCategorias);
  const salvarCategoria = useCategoriaStore((state) => state.salvarCategoria);
  const atualizarCategoria = useCategoriaStore((state) => state.atualizarCategoria);
  const removerCategoria = useCategoriaStore((state) => state.removerCategoria);
  const [modalAberto, setModalAberto] = useState(false);
  const [selecionada, setSelecionada] = useState<Categoria | null>(null);
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!carregado) {
      void carregar().catch((error: unknown) => {
        console.error("Erro ao carregar categorias:", error);
        toast.error(obterMensagemErroApi(error, "Não foi possível carregar as categorias."));
      });
    }
  }, [carregado, carregar]);

  function abrirCadastro(categoria: Categoria | null = null) {
    setSelecionada(categoria);
    setDescricao(categoria?.descricao ?? "");
    setModalAberto(true);
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valor = descricao.trim();
    if (!valor) {
      toast.error("Informe a descrição da categoria.");
      return;
    }
    setSalvando(true);
    try {
      if (selecionada) {
        await categoriaService.atualizar(selecionada.id, valor);
        atualizarCategoria({ ...selecionada, descricao: valor });
        toast.success("Categoria atualizada com sucesso.");
      } else {
        salvarCategoria(await categoriaService.cadastrar(valor));
        toast.success("Categoria cadastrada com sucesso.");
      }
      setModalAberto(false);
    } catch (error) {
      toast.error(obterMensagemErroApi(error, "Não foi possível salvar a categoria."));
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(categoria: Categoria) {
    if (!window.confirm(`Excluir a categoria “${categoria.descricao}”?`)) return;
    try {
      await categoriaService.excluir(categoria.id);
      removerCategoria(categoria.id);
      toast.success("Categoria excluída com sucesso.");
    } catch (error) {
      toast.error(obterMensagemErroApi(error, "Não foi possível excluir a categoria."));
    }
  }

  return (
    <>
      <CrudPage
        title="Categorias"
        description="Gerencie as categorias utilizadas no cadastro de produtos e vouchers."
        primaryAction={
          <button type="button" onClick={() => abrirCadastro()} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900">
            <Plus size={17} /> Nova categoria
          </button>
        }
        loading={loading}
        totalItems={categorias.length}
        currentPage={1}
        itemsPerPage={categorias.length || 1}
        onPageChange={() => undefined}
        emptyState={
          <div className="py-8 text-center">
            <Tags size={42} className="mx-auto mb-3 text-[var(--text-muted)]" />
            <h2 className="text-lg font-semibold text-[var(--text-strong)]">Nenhuma categoria cadastrada</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Cadastre uma categoria para organizar os produtos.</p>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0">
            <thead><tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]"><th className="px-4 py-3 font-medium">Categoria</th><th className="px-4 py-3 text-right font-medium">Ações</th></tr></thead>
            <tbody>
              {categorias.map((categoria) => (
                <tr key={categoria.id} className="border-t border-[var(--border)] hover:bg-[var(--surface-secondary)]/70">
                  <td className="px-4 py-4 text-sm font-medium text-[var(--text-strong)]">{categoria.descricao}</td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-2">
                    <button type="button" onClick={() => abrirCadastro(categoria)} title="Editar categoria" aria-label={`Editar ${categoria.descricao}`} className="rounded-lg border border-[var(--border)] p-2 hover:bg-[var(--surface-secondary)]"><PencilLine size={16} /></button>
                    <button type="button" onClick={() => void excluir(categoria)} title="Excluir categoria" aria-label={`Excluir ${categoria.descricao}`} className="rounded-lg border border-[var(--border)] p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CrudPage>

      <ModalBase
        aberto={modalAberto}
        onClose={() => !salvando && setModalAberto(false)}
        bloqueado={salvando}
        titulo={selecionada ? "Editar categoria" : "Nova categoria"}
        descricao="A descrição será exibida nos cadastros de produto e voucher."
        icon={Tags}
        footer={<>
          <button type="button" onClick={() => setModalAberto(false)} disabled={salvando} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold">Cancelar</button>
          <button type="submit" form="form-categoria" disabled={salvando} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900">
            {salvando && <LoaderCircle size={16} className="animate-spin" />}{salvando ? "Salvando..." : "Salvar categoria"}
          </button>
        </>}
      >
        <form id="form-categoria" onSubmit={(event) => void salvar(event)}>
          <label htmlFor="descricao-categoria" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">Descrição</label>
          <input id="descricao-categoria" autoFocus value={descricao} onChange={(event) => setDescricao(event.target.value)} maxLength={100} required disabled={salvando} placeholder="Ex.: Bebidas" className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none focus:border-[var(--border-strong)]" />
          <p className="mt-2 text-xs text-[var(--text-muted)]">Máximo de 100 caracteres.</p>
        </form>
      </ModalBase>
    </>
  );
}
