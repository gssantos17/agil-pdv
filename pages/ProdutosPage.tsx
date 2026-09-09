import {
  AlertTriangle,
  Box,
  DollarSign,
  PackageSearch,
  PencilLine,
  Plus,
  PowerOff,
  Search,
  ShieldCheck,
  Warehouse,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { ModalBase } from "../components/ModalBase";
import { CrudPage } from "../components/crud/PaginaCrud";
import { useCategoriaStore } from "../feature/categoria/store/categoria-store";
import { EditarProdutoModal } from "../feature/produto/components/EditarProdutoModal";
import { MovimentarEstoqueModal } from "../feature/produto/components/MovimentarEstoqueModal";
import { NovoProdutoModal } from "../feature/produto/components/NovoProdutoModal";

import { produtoService } from "../services/produtoService";

import type {
  Produto,
  ProdutoResumo,
} from "../types";

const ITENS_POR_PAGINA = 10;

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function ProdutosPage() {
  const categorias = useCategoriaStore(
    (state) => state.categorias
  );

  const carregarCategorias = useCategoriaStore(
    (state) => state.carregarCategorias
  );

  const [busca, setBusca] = useState("");

  const [categoriaId, setCategoriaId] = useState("todos");

  const [statusFiltro, setStatusFiltro] =
    useState<"todos" | "ativos" | "inativos">("todos");

  const [paginaAtual, setPaginaAtual] = useState(1);

  const [produtos, setProdutos] = useState<Produto[]>([]);

  const [loading, setLoading] = useState(true);

  const [totalRegistros, setTotalRegistros] =
    useState(0);

  const [resumo, setResumo] = useState<ProdutoResumo>({
    ativos: 0,
    estoqueBaixo: 0,
    valorEstoque: 0,
  });

  const [modalNovoProdutoAberto, setModalNovoProdutoAberto] =
    useState(false);

  const [produtoSelecionado, setProdutoSelecionado] =
    useState<Produto | null>(null);

  const [produtoStatusSelecionado, setProdutoStatusSelecionado] =
    useState<{ produto: Produto; novoStatus: boolean } | null>(null);

  const [produtoEstoqueSelecionado, setProdutoEstoqueSelecionado] =
    useState<Produto | null>(null);

  useEffect(() => {
    void carregarCategorias();
  }, [carregarCategorias]);

  useEffect(() => {
    async function carregarProdutos() {
      const buscaNormalizada = busca.trim();

      try {
        setLoading(true);

        if (buscaNormalizada && /^\d+$/.test(buscaNormalizada)) {
          const produtoEncontrado =
            await produtoService.buscarPorCodigoBarras(
              buscaNormalizada
            );

          setProdutos(produtoEncontrado ? [produtoEncontrado] : []);
          setTotalRegistros(produtoEncontrado ? 1 : 0);
          setResumo({
            ativos: produtoEncontrado ? 1 : 0,
            estoqueBaixo: 0,
            valorEstoque: produtoEncontrado ? produtoEncontrado.precoCusto : 0,
          });

          return;
        }

        const resultado = await produtoService.listar({
          nome: buscaNormalizada || undefined,
          categoriaId:
            categoriaId === "todos"
              ? undefined
              : Number(categoriaId),
          ativo:
            statusFiltro === "todos"
              ? undefined
              : statusFiltro === "ativos",
          pagina: paginaAtual,
          limite: ITENS_POR_PAGINA,
          ordenarPor: "nome",
          ascendente: true,
        });

        setProdutos(resultado.dados);
        setTotalRegistros(resultado.totalRegistros);
        setResumo(resultado.resumo);
      } catch (error) {
        console.error(
          "Erro ao carregar produtos:",
          error
        );

        toast.error(
          "Não foi possível carregar os produtos."
        );

        setProdutos([]);
        setTotalRegistros(0);
        setResumo({
          ativos: 0,
          estoqueBaixo: 0,
          valorEstoque: 0,
        });
      } finally {
        setLoading(false);
      }
    }

    void carregarProdutos();
  }, [busca, categoriaId, statusFiltro, paginaAtual]);

  const categoriasOpcoes = useMemo(
    () => [
      {
        id: "todos",
        descricao: "Todas as categorias",
      },
      ...categorias,
    ],
    [categorias]
  );

  function limparFiltros() {
    setBusca("");
    setCategoriaId("todos");
    setStatusFiltro("todos");
    setPaginaAtual(1);
  }

  function handleProdutoCadastrado(_produto: Produto) {
    setModalNovoProdutoAberto(false);
    setPaginaAtual(1);
  }

  function handleProdutoAtualizado(produtoAtualizado: Produto) {
    setProdutos((itensAtuais) =>
      itensAtuais.map((produto) =>
        produto.id === produtoAtualizado.id
          ? produtoAtualizado
          : produto
      )
    );

    setProdutoSelecionado(null);
  }

  function handleEstoqueAtualizado(produtoAtualizado: Produto) {
    setProdutos((itensAtuais) =>
      itensAtuais.map((produto) =>
        produto.id === produtoAtualizado.id
          ? produtoAtualizado
          : produto
      )
    );

    setProdutoEstoqueSelecionado(null);
  }

  function abrirConfirmacaoStatus(produto: Produto) {
    setProdutoStatusSelecionado({
      produto,
      novoStatus: !produto.ativo,
    });
  }

  async function confirmarStatusProduto() {
    if (!produtoStatusSelecionado) {
      return;
    }

    const { produto, novoStatus } =
      produtoStatusSelecionado;

    try {
      await produtoService.alterarStatus(
        produto.id,
        { ativo: novoStatus }
      );

      setProdutos((itensAtuais) =>
        itensAtuais.map((item) =>
          item.id === produto.id
            ? { ...item, ativo: novoStatus }
            : item
        )
      );

      setProdutoStatusSelecionado(null);

      toast.success(
        novoStatus
          ? "Produto ativado com sucesso."
          : "Produto inativado com sucesso."
      );
    } catch (error) {
      console.error(
        "Erro ao alterar status do produto:",
        error
      );

      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível alterar o status do produto."
      );
    }
  }

  const summaryCards = [
    {
      label: "Total",
      value: totalRegistros,
      hint: "Produtos cadastrados",
      icon: PackageSearch,
      tone: "default" as const,
    },
    {
      label: "Ativos",
      value: resumo.ativos,
      hint: "Disponíveis para venda",
      icon: ShieldCheck,
      tone: "emerald" as const,
    },
    {
      label: "Estoque baixo",
      value: resumo.estoqueBaixo,
      hint: "Acima ou no mínimo",
      icon: AlertTriangle,
      tone: "amber" as const,
    },
    {
      label: "Valor em estoque",
      value: formatadorMoeda.format(
        resumo.valorEstoque
      ),
      hint: "Custo estimado",
      icon: DollarSign,
      tone: "sky" as const,
    },
  ];

  const filters = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">
          Buscar produto
        </span>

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
          placeholder="Buscar por nome ou código de barras"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
        />
      </label>

      <select
        value={categoriaId}
        onChange={(event) => {
          setCategoriaId(event.target.value);
          setPaginaAtual(1);
        }}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
      >
        {categoriasOpcoes.map((categoria) => (
          <option
            key={categoria.id}
            value={categoria.id}
          >
            {categoria.descricao}
          </option>
        ))}
      </select>

      <select
        value={statusFiltro}
        onChange={(event) => {
          setStatusFiltro(
            event.target.value as
              | "todos"
              | "ativos"
              | "inativos"
          );

          setPaginaAtual(1);
        }}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
      >
        <option value="todos">Todos</option>
        <option value="ativos">Ativos</option>
        <option value="inativos">Inativos</option>
      </select>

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
      <Box
        size={44}
        className="mb-4 text-[var(--text-muted)]"
      />

      <h2 className="text-lg font-semibold text-[var(--text-strong)]">
        Nenhum produto encontrado
      </h2>

      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Tente ajustar a busca, a categoria ou o filtro de status.
      </p>
    </>
  );

  return (
    <CrudPage
      title="Produtos"
      description="Gerencie o catálogo, o estoque e os preços."
      primaryAction={
        <button
          type="button"
          onClick={() =>
            setModalNovoProdutoAberto(true)
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <Plus size={17} />
          Novo produto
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
              <th className="px-4 py-3 font-medium">
                Produto
              </th>

              <th className="px-4 py-3 font-medium">
                Categoria
              </th>

              <th className="px-4 py-3 font-medium">
                Preço
              </th>

              <th className="px-4 py-3 font-medium">
                Estoque
              </th>

              <th className="px-4 py-3 font-medium">
                Status
              </th>

              <th className="px-4 py-3 text-center font-medium">
                <span className="inline-flex w-full justify-center">
                  Ações
                </span>
              </th>
            </tr>
          </thead>

          <tbody>
            {produtos.map((produto) => (
              <tr
                key={produto.id}
                className={[
                  "border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70",
                  !produto.ativo
                    ? "border-l-2 border-l-red-300"
                    : produto.estoqueAtual <=
                        produto.estoqueMinimo
                      ? "border-l-2 border-l-amber-300"
                      : "",
                ].join(" ")}
              >
                <td className="px-4 py-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                        {produto.nome}
                      </strong>

                      {!produto.ativo && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-700 dark:bg-red-950/30 dark:text-red-300">
                          Inativo
                        </span>
                      )}
                    </div>

                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      {produto.codigoBarras ??
                        "Sem código de barras"}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-4 text-sm text-[var(--text)]">
                  {produto.categoriaDescricao}
                </td>

                <td className="px-4 py-4 text-sm font-medium text-[var(--text-strong)]">
                  {formatadorMoeda.format(
                    produto.precoVenda
                  )}
                </td>

                <td className="px-4 py-4 text-sm text-[var(--text)]">
                  <div className="flex items-center gap-2">
                    <Warehouse
                      size={15}
                      className={
                        produto.estoqueAtual <=
                        produto.estoqueMinimo
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }
                    />

                    <span
                      className={
                        produto.estoqueAtual <=
                        produto.estoqueMinimo
                          ? "font-semibold text-amber-700 dark:text-amber-300"
                          : ""
                      }
                    >
                      {produto.estoqueAtual} un.
                    </span>

                    {produto.estoqueAtual <=
                      produto.estoqueMinimo && (
                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                        Baixo
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-4">
                  <span
                    className={[
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                      produto.ativo
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                        : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
                    ].join(" ")}
                  >
                    {produto.ativo
                      ? "Ativo"
                      : "Inativo"}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setProdutoSelecionado(produto)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    >
                      <PencilLine size={12} />
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        abrirConfirmacaoStatus(produto)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    >
                      <PowerOff
                        size={12}
                        className={
                          produto.ativo
                            ? "rotate-180"
                            : ""
                        }
                      />

                      {produto.ativo
                        ? "Inativar"
                        : "Ativar"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setProdutoEstoqueSelecionado(
                          produto
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    >
                      <Warehouse size={12} />
                      Estoque
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NovoProdutoModal
        aberto={modalNovoProdutoAberto}
        onClose={() =>
          setModalNovoProdutoAberto(false)
        }
        categorias={categorias}
        onProdutoCadastrado={
          handleProdutoCadastrado
        }
      />

      <EditarProdutoModal
        aberto={produtoSelecionado !== null}
        produto={produtoSelecionado}
        onClose={() =>
          setProdutoSelecionado(null)
        }
        categorias={categorias}
        onProdutoAtualizado={
          handleProdutoAtualizado
        }
      />

      <ModalBase
        aberto={
          produtoStatusSelecionado !== null
        }
        onClose={() =>
          setProdutoStatusSelecionado(null)
        }
        largura="sm"
        titulo={
          produtoStatusSelecionado?.novoStatus
            ? "Ativar produto"
            : "Desativar produto"
        }
        descricao={
          produtoStatusSelecionado?.novoStatus
            ? "Disponibilize este produto novamente para venda."
            : "Impede que este produto continue sendo vendido até ser reativado."
        }
        icon={AlertTriangle}
        footer={
          <>
            <button
              type="button"
              onClick={() =>
                setProdutoStatusSelecionado(null)
              }
              className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={() =>
                void confirmarStatusProduto()
              }
              className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              Confirmar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-sm text-[var(--text)]">
              Você está alterando o produto

              <span className="ml-1 font-semibold text-[var(--text-strong)]">
                {
                  produtoStatusSelecionado
                    ?.produto.nome
                }
              </span>
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Status atual
              </div>

              <span
                className={[
                  "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                  produtoStatusSelecionado
                    ?.produto.ativo
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                    : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
                ].join(" ")}
              >
                {
                  produtoStatusSelecionado
                    ?.produto.ativo
                    ? "Ativo"
                    : "Inativo"
                }
              </span>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Próximo status
              </div>

              <span
                className={[
                  "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                  produtoStatusSelecionado
                    ?.novoStatus
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                    : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
                ].join(" ")}
              >
                {
                  produtoStatusSelecionado
                    ?.novoStatus
                    ? "Ativo"
                    : "Inativo"
                }
              </span>
            </div>
          </div>
        </div>
      </ModalBase>

      <MovimentarEstoqueModal
        aberto={
          produtoEstoqueSelecionado !== null
        }
        produto={produtoEstoqueSelecionado}
        onClose={() =>
          setProdutoEstoqueSelecionado(null)
        }
        onEstoqueAtualizado={
          handleEstoqueAtualizado
        }
      />
    </CrudPage>
  );
}