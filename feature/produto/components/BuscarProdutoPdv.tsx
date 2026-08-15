import {
  Barcode,
  LoaderCircle,
  PackageSearch,
  Search,
} from "lucide-react";

import {
  type FormEvent,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { produtoService } from "../../../services/produtoService";

import type { ProdutoPdv } from "../../../types";

interface BuscarProdutoPdvProps {
  onAdicionarProduto: (produto: ProdutoPdv) => void;
}

export interface BuscarProdutoPdvRef {
  focar: () => void;
  limpar: () => void;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarUnidadeMedida(
  unidade: number
): string {
  switch (unidade) {
    case 0:
      return "un";
    case 1:
      return "kg";
    case 2:
      return "g";
    case 3:
      return "cx";
    case 4:
      return "fd";
    case 5:
      return "lt";
    case 6:
      return "ml";
    case 7:
      return "m";
    case 8:
      return "m²";
    case 9:
      return "pct";
    default:
      return "un";
  }
}

export const BuscarProdutoPdv = forwardRef<
  BuscarProdutoPdvRef,
  BuscarProdutoPdvProps
>(function BuscarProdutoPdv(
  {
    onAdicionarProduto,
  },
  ref
) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [termo, setTermo] = useState("");
  const [produtos, setProdutos] = useState<ProdutoPdv[]>([]);

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscaRealizada, setBuscaRealizada] =
    useState(false);

  function focarCampoBusca() {
    window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
  }

  function limparBusca() {
    setTermo("");
    setProdutos([]);
    setErro(null);
    setBuscaRealizada(false);

    focarCampoBusca();
  }

  useImperativeHandle(
    ref,
    () => ({
      focar: focarCampoBusca,
      limpar: limparBusca,
    }),
    []
  );

  useEffect(() => {
    focarCampoBusca();
  }, []);

  function adicionarProduto(produto: ProdutoPdv) {
    if (produto.estoqueAtual <= 0) {
      setErro(
        `O produto ${produto.nome} não possui estoque disponível.`
      );

      return;
    }

    try {
      onAdicionarProduto(produto);
      limparBusca();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível adicionar o produto."
      );
    }
  }

  async function executarBusca(termoBusca: string) {
    const termoNormalizado = termoBusca.trim();

    if (!termoNormalizado) {
      setProdutos([]);
      setErro("Informe o nome ou código do produto.");
      setBuscaRealizada(false);

      return;
    }

    setLoading(true);
    setErro(null);
    setBuscaRealizada(false);

    try {
      const resultado =
        await produtoService.buscarParaPdv(
          termoNormalizado
        );

      setProdutos(resultado);
      setBuscaRealizada(true);

      const produtoExatoPorCodigo = resultado.find(
        (produto) =>
          produto.codigoBarras === termoNormalizado
      );

      if (produtoExatoPorCodigo) {
        adicionarProduto(produtoExatoPorCodigo);
        return;
      }

      if (resultado.length === 1) {
        adicionarProduto(resultado[0]);
      }
    } catch {
      setProdutos([]);
      setBuscaRealizada(true);
      setErro("Não foi possível buscar os produtos.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    await executarBusca(termo);
  }

  useEffect(() => {
    const termoNormalizado = termo.trim();

    if (termoNormalizado.length < 2) {
      setProdutos([]);
      setErro(null);
      setBuscaRealizada(false);

      return;
    }

    const timeout = window.setTimeout(() => {
      void executarBusca(termoNormalizado);
    }, 500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [termo]);

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
          <Barcode size={20} />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Adicionar produto
            </h2>

            <kbd className="rounded border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
              F6
            </kbd>
          </div>

          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Digite o código ou pesquise pelo nome do item.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative min-w-0 flex-1">
          <Search
            size={19}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />

          <input
            ref={inputRef}
            id="buscaProdutoPdv"
            name="buscaProdutoPdv"
            type="search"
            value={termo}
            onChange={(event) =>
              setTermo(event.target.value)
            }
            placeholder="Código de barras ou nome do produto"
            autoComplete="off"
            disabled={loading}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-11 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />

          {loading && (
            <LoaderCircle
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[var(--text-muted)]"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !termo.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
        >
          <Search size={18} />
          Buscar
        </button>
      </form>

      {erro && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
        >
          {erro}
        </div>
      )}

      {buscaRealizada &&
        !loading &&
        !erro &&
        produtos.length === 0 && (
          <div className="mt-4 rounded-lg border border-dashed border-[var(--border)] px-4 py-7 text-center">
            <PackageSearch
              size={24}
              className="mx-auto text-[var(--text-muted)]"
            />

            <p className="mt-3 text-sm font-semibold text-[var(--text-strong)]">
              Nenhum produto encontrado
            </p>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Verifique o código ou tente pesquisar por
              outro nome.
            </p>
          </div>
        )}

      {produtos.length > 1 && (
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--border)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {produtos.length} produtos encontrados
            </p>
          </div>

          <div className="max-h-72 divide-y divide-[var(--border)] overflow-y-auto">
            {produtos.map((produto) => {
              const semEstoque =
                produto.estoqueAtual <= 0;

              return (
                <button
                  key={produto.id}
                  type="button"
                  onClick={() =>
                    adicionarProduto(produto)
                  }
                  disabled={semEstoque}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                      {produto.nome}
                    </strong>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                      <span>
                        Código:{" "}
                        {produto.codigoBarras ??
                          "Não informado"}
                      </span>

                      <span>
                        Estoque: {produto.estoqueAtual} {formatarUnidadeMedida(produto.unidadeMedida)}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <strong className="block text-sm font-semibold text-[var(--text-strong)]">
                      {formatadorMoeda.format(
                        produto.precoVenda
                      )}
                    </strong>

                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      {semEstoque
                        ? "Sem estoque"
                        : "Adicionar"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
});