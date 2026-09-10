import {
  AlertTriangle,
  DollarSign,
  PackageSearch,
  ShieldCheck,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { useCategoriaStore } from "../../categoria/store/categoria-store";
import { produtoService } from "../../../services/produtoService";

import type { Produto, ProdutoResumo } from "../../../types";

const ITENS_POR_PAGINA = 10;

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function useProdutos() {
  const categorias = useCategoriaStore((state) => state.categorias);
  const carregarCategorias = useCategoriaStore((state) => state.carregarCategorias);

  const [busca, setBusca] = useState("");
  const [categoriaId, setCategoriaId] = useState("todos");
  const [statusFiltro, setStatusFiltro] = useState<"todos" | "ativos" | "inativos">("todos");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [resumo, setResumo] = useState<ProdutoResumo>({
    ativos: 0,
    estoqueBaixo: 0,
    valorEstoque: 0,
  });
  const [modalNovoProdutoAberto, setModalNovoProdutoAberto] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
  const [produtoStatusSelecionado, setProdutoStatusSelecionado] = useState<{ produto: Produto; novoStatus: boolean } | null>(null);
  const [produtoEstoqueSelecionado, setProdutoEstoqueSelecionado] = useState<Produto | null>(null);

  useEffect(() => {
    void carregarCategorias();
  }, [carregarCategorias]);

  useEffect(() => {
    async function carregarProdutos() {
      const buscaNormalizada = busca.trim();

      try {
        setLoading(true);

        if (buscaNormalizada && /^\d+$/.test(buscaNormalizada)) {
          const produtoEncontrado = await produtoService.buscarPorCodigoBarras(buscaNormalizada);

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
          categoriaId: categoriaId === "todos" ? undefined : Number(categoriaId),
          ativo: statusFiltro === "todos" ? undefined : statusFiltro === "ativos",
          pagina: paginaAtual,
          limite: ITENS_POR_PAGINA,
          ordenarPor: "nome",
          ascendente: true,
        });

        setProdutos(resultado.dados);
        setTotalRegistros(resultado.totalRegistros);
        setResumo(resultado.resumo);
      } catch (error) {
        console.error("Erro ao carregar produtos:", error);
        toast.error("Não foi possível carregar os produtos.");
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
  }, [busca, categoriaId, statusFiltro, paginaAtual, carregarCategorias]);

  const categoriasOpcoes = useMemo(
    () => [{ id: "todos", descricao: "Todas as categorias" }, ...categorias],
    [categorias]
  );

  const summaryCards = useMemo(
    () => [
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
        value: formatadorMoeda.format(resumo.valorEstoque),
        hint: "Custo estimado",
        icon: DollarSign,
        tone: "sky" as const,
      },
    ],
    [resumo, totalRegistros]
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
        produto.id === produtoAtualizado.id ? produtoAtualizado : produto
      )
    );

    setProdutoSelecionado(null);
  }

  function handleEstoqueAtualizado(produtoAtualizado: Produto) {
    setProdutos((itensAtuais) =>
      itensAtuais.map((produto) =>
        produto.id === produtoAtualizado.id ? produtoAtualizado : produto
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

    const { produto, novoStatus } = produtoStatusSelecionado;

    try {
      await produtoService.alterarStatus(produto.id, { ativo: novoStatus });

      setProdutos((itensAtuais) =>
        itensAtuais.map((item) =>
          item.id === produto.id ? { ...item, ativo: novoStatus } : item
        )
      );

      setProdutoStatusSelecionado(null);

      toast.success(
        novoStatus ? "Produto ativado com sucesso." : "Produto inativado com sucesso."
      );
    } catch (error) {
      console.error("Erro ao alterar status do produto:", error);
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível alterar o status do produto."
      );
    }
  }

  return {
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
    resumo,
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
    itensPorPagina: ITENS_POR_PAGINA,
  };
}
