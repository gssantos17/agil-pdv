import {
  AlertTriangle,
  CheckCircle2,
  Info,
  LoaderCircle,
  PackagePlus,
  TrendingUp,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { toast } from "sonner";

import { CurrencyInput } from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";
import { ModalBase } from "../../../components/ModalBase";
import { produtoService } from "../../../services/produtoService";
import { UnidadeMedida } from "../../../types";

import type { Categoria, Produto } from "../../../types";

interface EditarProdutoModalProps {
  aberto: boolean;
  produto: Produto | null;
  onClose: () => void;
  categorias: Categoria[];
  onProdutoAtualizado: (produto: Produto) => void;
}

const unidadeMedidaOpcoes = Object.entries(UnidadeMedida).map(
  ([label, valor]) => ({
    label,
    valor: Number(valor),
  })
);

export function EditarProdutoModal({
  aberto,
  produto,
  onClose,
  categorias,
  onProdutoAtualizado,
}: EditarProdutoModalProps) {
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [codigoBarras, setCodigoBarras] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [precoCusto, setPrecoCusto] = useState("");
  const [precoVenda, setPrecoVenda] = useState("");
  const [unidadeMedida, setUnidadeMedida] = useState<number>(UnidadeMedida.UN);
  const [estoqueAtual, setEstoqueAtual] = useState("0");
  const [estoqueMinimo, setEstoqueMinimo] = useState("0");
  const [ativo, setAtivo] = useState(true);

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<{
    nome?: string;
    codigoBarras?: string;
    categoria?: string;
    precoCusto?: string;
    precoVenda?: string;
    estoqueAtual?: string;
    estoqueMinimo?: string;
  }>({});
  const [previousProps, setPreviousProps] = useState({
    aberto: false,
    produto: null as Produto | null,
  });

  function limparErroCampo(campo: keyof typeof errosCampos) {
    setErrosCampos((anterior) => ({
      ...anterior,
      [campo]: undefined,
    }));
  }

  if (
    previousProps.aberto !== aberto ||
    (aberto && previousProps.produto !== produto)
  ) {
    setPreviousProps({ aberto, produto });

    if (aberto && produto) {
      setNome(produto.nome ?? "");
      setCodigoBarras(produto.codigoBarras ?? "");
      setCategoriaId(String(produto.categoriaId ?? ""));
      setPrecoCusto(String(produto.precoCusto ?? "0"));
      setPrecoVenda(String(produto.precoVenda ?? "0"));
      setUnidadeMedida(Number(produto.unidadeMedida ?? UnidadeMedida.UN));
      setEstoqueAtual(String(produto.estoqueAtual ?? "0"));
      setEstoqueMinimo(String(produto.estoqueMinimo ?? "0"));
      setAtivo(Boolean(produto.ativo));
      setErro(null);
      setErrosCampos({});
    }
  }

  useEffect(() => {
    if (!aberto || !produto) {
      return;
    }

    const timeout = window.setTimeout(() => {
      nomeInputRef.current?.focus();
    }, 100);

    return () => window.clearTimeout(timeout);
  }, [aberto, produto]);

  const precoCustoNumero = converterMoedaParaNumero(precoCusto);
  const precoVendaNumero = converterMoedaParaNumero(precoVenda);

  const margemEstimada = (() => {
    if (!Number.isFinite(precoCustoNumero) || !Number.isFinite(precoVendaNumero) || precoCustoNumero <= 0) {
      return null;
    }

    const diferenca = precoVendaNumero - precoCustoNumero;
    const percentual = (diferenca / precoCustoNumero) * 100;

    return {
      diferenca,
      percentual,
    };
  })();

  function handleClose() {
    if (loading) {
      return;
    }

    setErro(null);
    setErrosCampos({});
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!produto) {
      return;
    }

    const nomeNormalizado = nome.trim();
    const codigoBarrasNormalizado = codigoBarras.trim() || null;
    const categoriaIdNumerico = Number(categoriaId);
    const precoCustoNumerico = converterMoedaParaNumero(precoCusto);
    const precoVendaNumerico = converterMoedaParaNumero(precoVenda);
    const estoqueAtualNumerico = Number(estoqueAtual);
    const estoqueMinimoNumerico = Number(estoqueMinimo);

    const camposComErro: typeof errosCampos = {};

    if (!nomeNormalizado) {
      camposComErro.nome = "Preencha o nome do produto.";
    }

    if (!categoriaId || Number.isNaN(categoriaIdNumerico) || categoriaIdNumerico <= 0) {
      camposComErro.categoria = "Selecione uma categoria.";
    }

    if (!Number.isFinite(precoCustoNumerico) || precoCustoNumerico < 0) {
      camposComErro.precoCusto = "Informe um preço de custo válido.";
    }

    if (!Number.isFinite(precoVendaNumerico) || precoVendaNumerico <= 0) {
      camposComErro.precoVenda = "Informe um preço de venda válido.";
    } else if (
      Number.isFinite(precoCustoNumerico) &&
      precoCustoNumerico >= 0 &&
      precoVendaNumerico < precoCustoNumerico
    ) {
      camposComErro.precoVenda = "O preço de venda não pode ser menor que o custo.";
    }

    if (!Number.isFinite(estoqueAtualNumerico) || estoqueAtualNumerico < 0) {
      camposComErro.estoqueAtual = "Informe um estoque inicial válido.";
    }

    if (!Number.isFinite(estoqueMinimoNumerico) || estoqueMinimoNumerico < 0) {
      camposComErro.estoqueMinimo = "Informe um estoque mínimo válido.";
    }

    if (Object.keys(camposComErro).length > 0) {
      setErrosCampos(camposComErro);
      setErro(null);
      if (camposComErro.nome) {
        nomeInputRef.current?.focus();
      }
      return;
    }

    setLoading(true);
    setErro(null);
    setErrosCampos({});

    try {
      if (codigoBarrasNormalizado) {
        try {
          const produtoExistente = await produtoService.buscarPorCodigoBarras(codigoBarrasNormalizado);

          if (produtoExistente && produtoExistente.id !== produto.id) {
            setErrosCampos((anterior) => ({
              ...anterior,
              codigoBarras: "Já existe um produto cadastrado com este código de barras.",
            }));
            setErro(null);
            document.getElementById("codigoBarrasProdutoEditar")?.focus();
            return;
          }
        } catch (error) {
          const status = (error as { response?: { status?: number } })?.response?.status;
          if (status !== 404) {
            throw error;
          }
        }
      }

      const payload = {
        nome: nomeNormalizado,
        codigoBarras: codigoBarrasNormalizado,
        categoriaId: categoriaIdNumerico,
        precoCusto: precoCustoNumerico,
        precoVenda: precoVendaNumerico,
        unidadeMedida: Number(unidadeMedida) as (typeof UnidadeMedida)[keyof typeof UnidadeMedida],
        estoqueAtual: estoqueAtualNumerico,
        estoqueMinimo: estoqueMinimoNumerico,
        ncm: produto.ncm,
        cest: produto.cest,
        cfopPadrao: produto.cfopPadrao,
        origem: produto.origem,
      };

      await produtoService.atualizar(produto.id, payload);

      const produtoAtualizado: Produto = {
        ...produto,
        nome: nomeNormalizado,
        codigoBarras: codigoBarrasNormalizado,
        categoriaId: categoriaIdNumerico,
        precoCusto: precoCustoNumerico,
        precoVenda: precoVendaNumerico,
        unidadeMedida: Number(unidadeMedida) as (typeof UnidadeMedida)[keyof typeof UnidadeMedida],
        estoqueAtual: estoqueAtualNumerico,
        estoqueMinimo: estoqueMinimoNumerico,
      };

      onProdutoAtualizado(produtoAtualizado);
      toast.success("Produto atualizado com sucesso.");
      onClose();
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);

      const mensagemErro =
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível atualizar o produto.";

      const mensagemMinuscula = mensagemErro.toLowerCase();
      const campoErro =
        mensagemMinuscula.includes("código de barras") ||
        mensagemMinuscula.includes("codigo de barras")
          ? "codigoBarras"
          : null;

      if (campoErro) {
        setErrosCampos((anterior) => ({
          ...anterior,
          [campoErro]: "Já existe um produto cadastrado com este código de barras.",
        }));
        setErro(null);
        document.getElementById("codigoBarrasProduto")?.focus();
      } else {
        setErro(mensagemErro);
      }

      toast.error(mensagemErro);
    } finally {
      setLoading(false);
    }
  }

  if (!aberto || !produto) {
    return null;
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="lg"
      titulo="Editar produto"
      descricao="Atualize os dados do produto, preços e estoque."
      icon={PackagePlus}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-editar-produto"
            disabled={loading}
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && <LoaderCircle size={17} className="animate-spin" />}
            {loading ? "Salvando..." : "Salvar alterações"}
          </button>
        </>
      }
    >
      <form id="form-editar-produto" onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]">
              <Info size={16} className="text-[var(--text-muted)]" />
              Status do produto
            </div>

            <span
              className={[
                "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                ativo
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
              ].join(" ")}
            >
              {ativo ? "Ativo" : "Inativo"}
            </span>
          </div>

        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]">
            <Info size={16} className="text-[var(--text-muted)]" />
            Dados básicos
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="nomeProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Nome do produto
              </label>

              <input
                ref={nomeInputRef}
                id="nomeProdutoEditar"
                type="text"
                value={nome}
                onChange={(event) => {
                  setNome(event.target.value);
                  if (errosCampos.nome) {
                    limparErroCampo("nome");
                  }
                }}
                placeholder="Ex: Arroz 5kg"
                maxLength={150}
                disabled={loading}
                aria-invalid={Boolean(errosCampos.nome)}
                className={[
                  "w-full rounded-lg border bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60",
                  errosCampos.nome
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
                    : "border-[var(--border)] focus:border-[var(--border-strong)]",
                ].join(" ")}
              />

              {errosCampos.nome && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.nome}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="categoriaProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Categoria
              </label>

              <select
                id="categoriaProdutoEditar"
                value={categoriaId}
                onChange={(event) => {
                  setCategoriaId(event.target.value);
                  if (errosCampos.categoria) {
                    limparErroCampo("categoria");
                  }
                }}
                disabled={loading || categorias.length === 0}
                aria-invalid={Boolean(errosCampos.categoria)}
                className={[
                  "w-full rounded-lg border bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60",
                  errosCampos.categoria
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
                    : "border-[var(--border)] focus:border-[var(--border-strong)]",
                ].join(" ")}
              >
                <option value="">Selecione</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.descricao}
                  </option>
                ))}
              </select>

              {errosCampos.categoria && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.categoria}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="codigoBarrasProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Código de barras (opcional)
              </label>

              <input
                id="codigoBarrasProdutoEditar"
                type="text"
                value={codigoBarras}
                onChange={(event) => {
                  setCodigoBarras(event.target.value);
                  if (errosCampos.codigoBarras) {
                    limparErroCampo("codigoBarras");
                  }
                }}
                placeholder="Opcional"
                maxLength={50}
                disabled={loading}
                aria-invalid={Boolean(errosCampos.codigoBarras)}
                className={[
                  "w-full rounded-lg border bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60",
                  errosCampos.codigoBarras
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
                    : "border-[var(--border)] focus:border-[var(--border-strong)]",
                ].join(" ")}
              />

              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Deixe em branco se o produto não tiver GTIN ou código interno.
              </p>

              {errosCampos.codigoBarras && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.codigoBarras}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]">
            <TrendingUp size={16} className="text-[var(--text-muted)]" />
            Preços e margem
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="precoCustoProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Preço de custo
              </label>

              <CurrencyInput
                id="precoCustoProdutoEditar"
                value={precoCusto}
                onChange={(valor) => {
                  setPrecoCusto(valor);
                  if (errosCampos.precoCusto) {
                    limparErroCampo("precoCusto");
                  }
                }}
                placeholder="0,00"
                disabled={loading}
                aria-invalid={Boolean(errosCampos.precoCusto)}
                className={errosCampos.precoCusto ? "border-red-300 focus:border-red-500 focus:ring-red-500/10" : ""}
              />

              {errosCampos.precoCusto && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.precoCusto}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="precoVendaProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Preço de venda
              </label>

              <CurrencyInput
                id="precoVendaProdutoEditar"
                value={precoVenda}
                onChange={(valor) => {
                  setPrecoVenda(valor);
                  if (errosCampos.precoVenda) {
                    limparErroCampo("precoVenda");
                  }
                }}
                placeholder="0,00"
                disabled={loading}
                aria-invalid={Boolean(errosCampos.precoVenda)}
                className={errosCampos.precoVenda ? "border-red-300 focus:border-red-500 focus:ring-red-500/10" : ""}
              />

              {errosCampos.precoVenda && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.precoVenda}
                </p>
              )}

              {Number.isFinite(precoCustoNumero) &&
                Number.isFinite(precoVendaNumero) &&
                precoCustoNumero > 0 &&
                precoVendaNumero < precoCustoNumero && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    O preço de venda não pode ser menor que o custo.
                  </p>
                )}
            </div>
          </div>

          {margemEstimada && (
            <div
              className={[
                "mt-4 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm",
                margemEstimada.diferenca < 0
                  ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300",
              ].join(" ")}
            >
              {margemEstimada.diferenca < 0 ? (
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              )}

              <span>
                {margemEstimada.diferenca < 0
                  ? `Atenção: o preço de venda está abaixo do custo em ${Math.abs(margemEstimada.diferenca).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}.`
                  : `Margem estimada de ${margemEstimada.percentual.toFixed(1)}% sobre o custo.`}
              </span>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]">
            <Info size={16} className="text-[var(--text-muted)]" />
            Estoque
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label htmlFor="unidadeMedidaProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Unidade de medida
              </label>

              <select
                id="unidadeMedidaProdutoEditar"
                value={String(unidadeMedida)}
                onChange={(event) => setUnidadeMedida(Number(event.target.value))}
                disabled={loading}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {unidadeMedidaOpcoes.map((opcao) => (
                  <option key={opcao.label} value={String(opcao.valor)}>
                    {opcao.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="estoqueAtualProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Estoque atual
              </label>

              <input
                id="estoqueAtualProdutoEditar"
                type="number"
                min="0"
                step="0.01"
                value={estoqueAtual}
                onChange={(event) => {
                  setEstoqueAtual(event.target.value);
                  if (errosCampos.estoqueAtual) {
                    limparErroCampo("estoqueAtual");
                  }
                }}
                disabled={loading}
                aria-invalid={Boolean(errosCampos.estoqueAtual)}
                className={[
                  "w-full rounded-lg border bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60",
                  errosCampos.estoqueAtual
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
                    : "border-[var(--border)] focus:border-[var(--border-strong)]",
                ].join(" ")}
              />

              {errosCampos.estoqueAtual && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.estoqueAtual}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="estoqueMinimoProdutoEditar" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
                Estoque mínimo
              </label>

              <input
                id="estoqueMinimoProdutoEditar"
                type="number"
                min="0"
                step="0.01"
                value={estoqueMinimo}
                onChange={(event) => {
                  setEstoqueMinimo(event.target.value);
                  if (errosCampos.estoqueMinimo) {
                    limparErroCampo("estoqueMinimo");
                  }
                }}
                disabled={loading}
                aria-invalid={Boolean(errosCampos.estoqueMinimo)}
                className={[
                  "w-full rounded-lg border bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60",
                  errosCampos.estoqueMinimo
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
                    : "border-[var(--border)] focus:border-[var(--border-strong)]",
                ].join(" ")}
              />

              {errosCampos.estoqueMinimo && (
                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errosCampos.estoqueMinimo}
                </p>
              )}
            </div>
          </div>
        </section>

        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            {erro}
          </div>
        )}
      </form>
    </ModalBase>
  );
}
