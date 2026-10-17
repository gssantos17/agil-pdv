import {
  Barcode,
  LoaderCircle,
  PackageSearch,
  Search,
} from "lucide-react";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";

import { produtoService } from "../../../services/produtoService";

import {
  type ProdutoPdv,
  UnidadeMedida,
} from "../../../types";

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
  unidadeMedida: UnidadeMedida
): string {
  switch (unidadeMedida) {
    case UnidadeMedida.UN:
      return "un";
    case UnidadeMedida.KG:
      return "kg";
    case UnidadeMedida.G:
      return "g";
    case UnidadeMedida.CX:
      return "cx";
    case UnidadeMedida.FD:
      return "fd";
    case UnidadeMedida.LT:
      return "lt";
    case UnidadeMedida.ML:
      return "ml";
    case UnidadeMedida.M:
      return "m";
    case UnidadeMedida.M2:
      return "m²";
    case UnidadeMedida.PCT:
      return "pct";
    default:
      return "un";
  }
}

export const BuscarProdutoPdv = forwardRef<
  BuscarProdutoPdvRef,
  BuscarProdutoPdvProps
>(function BuscarProdutoPdv(
  { onAdicionarProduto },
  ref
) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const buscaIdRef = useRef(0);

  const [termo, setTermo] = useState("");
  const [produtos, setProdutos] =
    useState<ProdutoPdv[]>([]);
  const [loading, setLoading] =
    useState(false);
  const [erro, setErro] =
    useState<string | null>(null);
  const [indiceSelecionado, setIndiceSelecionado] =
    useState(0);

  const possuiMultiplosResultados =
    produtos.length > 1;

  const focarCampoBusca = useCallback(() => {
    window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
  }, []);

  const limparBusca = useCallback(() => {
    buscaIdRef.current += 1;

    setTermo("");
    setProdutos([]);
    setErro(null);
    setLoading(false);
    setIndiceSelecionado(0);

    focarCampoBusca();
  }, [focarCampoBusca]);

  useImperativeHandle(
    ref,
    () => ({
      focar: focarCampoBusca,
      limpar: limparBusca,
    }),
    [focarCampoBusca, limparBusca]
  );

  useEffect(() => {
    focarCampoBusca();
  }, [focarCampoBusca]);

  const adicionarProduto = useCallback(
    (produto: ProdutoPdv) => {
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
    },
    [limparBusca, onAdicionarProduto]
  );

  const executarBusca = useCallback(
    async (termoBusca: string) => {
      const termoNormalizado =
        termoBusca.trim();

      if (!termoNormalizado) {
        setProdutos([]);
        setErro(null);
        setLoading(false);
        setIndiceSelecionado(0);

        return;
      }

      const buscaId =
        ++buscaIdRef.current;

      setLoading(true);
      setErro(null);

      try {
        const resultado =
          await produtoService.buscarParaPdv(
            termoNormalizado
          );

        if (buscaId !== buscaIdRef.current) {
          return;
        }

        const produtoExatoPorCodigo =
          resultado.find(
            (produto) =>
              produto.codigoBarras ===
              termoNormalizado
          );

        if (produtoExatoPorCodigo) {
          adicionarProduto(
            produtoExatoPorCodigo
          );

          return;
        }

        if (resultado.length === 1) {
          adicionarProduto(resultado[0]);

          return;
        }

        setProdutos(resultado);
        setIndiceSelecionado(0);
      } catch {
        if (buscaId !== buscaIdRef.current) {
          return;
        }

        setProdutos([]);
        setErro(
          "Não foi possível buscar os produtos."
        );
      } finally {
        if (buscaId === buscaIdRef.current) {
          setLoading(false);
        }
      }
    },
    [adicionarProduto]
  );

  useEffect(() => {
    const termoNormalizado =
      termo.trim();

    if (!termoNormalizado) {
      buscaIdRef.current += 1;

      setProdutos([]);
      setErro(null);
      setLoading(false);
      setIndiceSelecionado(0);

      return;
    }

    const timeout =
      window.setTimeout(() => {
        void executarBusca(termoNormalizado);
      }, 250);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [termo, executarBusca]);

  function handleChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setTermo(event.target.value);
    setErro(null);
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Escape") {
      event.preventDefault();

      buscaIdRef.current += 1;

      setProdutos([]);
      setErro(null);
      setLoading(false);
      setIndiceSelecionado(0);

      return;
    }

    if (!possuiMultiplosResultados) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setIndiceSelecionado(
        (indice) =>
          (indice + 1) % produtos.length
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setIndiceSelecionado(
        (indice) =>
          (indice - 1 + produtos.length) %
          produtos.length
      );

      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const produto =
        produtos[indiceSelecionado];

      if (produto) {
        adicionarProduto(produto);
      }
    }
  }

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
      <div className="relative">
        <div className="flex items-center gap-3">
          <Barcode
            size={20}
            className="shrink-0 text-[var(--text-muted)]"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--text-strong)]">
                Buscar produto
              </span>

              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                F2
              </kbd>
            </div>
          </div>
        </div>

        <div className="relative mt-3">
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
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Código de barras ou nome do produto"
            autoComplete="off"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-11 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
          />

          {loading && (
            <LoaderCircle
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[var(--text-muted)]"
            />
          )}
        </div>

        {possuiMultiplosResultados &&
          !loading && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-xl">
              <div className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5">
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  {produtos.length} produtos encontrados
                </p>
              </div>

              <div className="max-h-72 overflow-y-auto">
                {produtos.map(
                  (produto, indice) => {
                    const semEstoque =
                      produto.estoqueAtual <= 0;

                    const selecionado =
                      indice ===
                      indiceSelecionado;

                    return (
                      <button
                        key={produto.id}
                        type="button"
                        onMouseEnter={() =>
                          setIndiceSelecionado(
                            indice
                          )
                        }
                        onClick={() =>
                          adicionarProduto(
                            produto
                          )
                        }
                        disabled={semEstoque}
                        className={[
                          "flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition",
                          selecionado
                            ? "bg-[var(--surface-secondary)]"
                            : "hover:bg-[var(--surface-secondary)]",
                          semEstoque
                            ? "cursor-not-allowed opacity-50"
                            : "",
                        ].join(" ")}
                      >
                        <div className="min-w-0">
                          <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                            {produto.nome}
                          </strong>

                          <span className="mt-1 block text-xs text-[var(--text-muted)]">
                            {produto.codigoBarras ??
                              "Sem código"}{" "}
                            ·{" "}
                            {produto.estoqueAtual}{" "}
                            {formatarUnidadeMedida(
                              produto.unidadeMedida
                            )}
                          </span>
                          {produto.percentualDescontoPromocional ? <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">-{produto.percentualDescontoPromocional}% promoção</span> : null}
                        </div>

                        <div className="shrink-0 text-right">
                          <strong className="block text-sm font-semibold text-[var(--text-strong)]">
                            {formatadorMoeda.format(
                              produto.precoVenda
                            )}
                          </strong>
                          {produto.precoVendaOriginal && produto.percentualDescontoPromocional ? <span className="block text-xs text-[var(--text-muted)] line-through">{formatadorMoeda.format(produto.precoVendaOriginal)}</span> : null}

                          <span className="mt-1 block text-[10px] text-[var(--text-muted)]">
                            {semEstoque
                              ? "Sem estoque"
                              : "Enter para adicionar"}
                          </span>
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}
      </div>

      {erro && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
        >
          {erro}
        </div>
      )}

      {!loading &&
        termo.trim() &&
        produtos.length === 0 &&
        !erro && (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-dashed border-[var(--border)] px-4 py-3">
            <PackageSearch
              size={20}
              className="shrink-0 text-[var(--text-muted)]"
            />

            <div>
              <p className="text-sm font-semibold text-[var(--text-strong)]">
                Nenhum produto encontrado
              </p>

              <p className="text-xs text-[var(--text-muted)]">
                Verifique o código ou tente outro
                termo.
              </p>
            </div>
          </div>
        )}
    </section>
  );
});
