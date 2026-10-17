import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Layers3,
  LoaderCircle,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { toast } from "sonner";

import { ModalBase } from "../../../components/ModalBase";
import { produtoService } from "../../../services/produtoService";
import { TipoMovimentacaoEstoque } from "../../../types";

import type { Produto } from "../../../types";

interface MovimentarEstoqueModalProps {
  aberto: boolean;
  produto: Produto | null;
  onClose: () => void;
  onEstoqueAtualizado: (produto: Produto) => void;
}

export function MovimentarEstoqueModal({
  aberto,
  produto,
  onClose,
  onEstoqueAtualizado,
}: MovimentarEstoqueModalProps) {
  const quantidadeInputRef = useRef<HTMLInputElement>(null);

  const [tipoMovimentacao, setTipoMovimentacao] = useState<
    TipoMovimentacaoEstoque | ""
  >("");
  const [quantidade, setQuantidade] = useState("1");
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [previousProps, setPreviousProps] = useState({
    aberto: false,
    produto: null as Produto | null,
  });

  if (
    previousProps.aberto !== aberto ||
    (aberto && previousProps.produto !== produto)
  ) {
    setPreviousProps({ aberto, produto });

    if (aberto && produto) {
      setTipoMovimentacao(TipoMovimentacaoEstoque.EntradaPorCompra);
      setQuantidade("1");
      setObservacao("");
      setErro(null);
    }
  }

  useEffect(() => {
    if (!aberto || !produto) {
      return;
    }

    const timeout = window.setTimeout(() => {
      quantidadeInputRef.current?.focus();
    }, 100);

    return () => window.clearTimeout(timeout);
  }, [aberto, produto]);

  function handleClose() {
    if (loading) {
      return;
    }

    setErro(null);
    setTipoMovimentacao("");
    setQuantidade("1");
    setObservacao("");
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!produto) {
      return;
    }

    if (!tipoMovimentacao) {
      setErro("Selecione o tipo da movimentação.");
      return;
    }

    const quantidadeNumerica = Number(quantidade);

    if (!Number.isFinite(quantidadeNumerica) || quantidadeNumerica <= 0) {
      setErro("Informe uma quantidade maior que zero.");
      return;
    }

    const isEntrada =
      tipoMovimentacao === TipoMovimentacaoEstoque.EntradaPorCompra ||
      tipoMovimentacao === TipoMovimentacaoEstoque.EntradaPorCancelamentoVenda ||
      tipoMovimentacao === TipoMovimentacaoEstoque.AjusteManualEntrada;

    const isSaida =
      tipoMovimentacao === TipoMovimentacaoEstoque.SaidaPorVenda ||
      tipoMovimentacao === TipoMovimentacaoEstoque.AjustePorPerdaAvaria ||
      tipoMovimentacao === TipoMovimentacaoEstoque.AjusteManualSaida;

    if (!isEntrada && !isSaida) {
      setErro("Tipo de movimentação inválido para este fluxo.");
      return;
    }

    if (isSaida && quantidadeNumerica > produto.estoqueAtual) {
      setErro(
        `Não é possível registrar uma saída maior que o estoque atual (${produto.estoqueAtual} unidades).`
      );
      return;
    }

    setErro(null);
    setLoading(true);

    try {
      const produtoAtualizado = isEntrada
        ? await produtoService.registrarEntradaEstoque(produto.id, {
            quantidade: quantidadeNumerica,
            tipo: tipoMovimentacao,
            observacao: observacao.trim() || null,
          })
        : await produtoService.registrarSaidaEstoque(produto.id, {
            quantidade: quantidadeNumerica,
            tipo: tipoMovimentacao,
            observacao: observacao.trim() || null,
          });

      onEstoqueAtualizado(produtoAtualizado);

      toast.success(
        isEntrada
          ? "Estoque atualizado com sucesso."
          : "Baixa de estoque registrada com sucesso."
      );

      onClose();
    } catch (error) {
      console.error("Erro ao movimentar estoque:", error);

      const mensagemErro =
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível registrar a movimentação de estoque.";

      toast.error(mensagemErro);
      setErro(mensagemErro);
    } finally {
      setLoading(false);
    }
  }

  if (!aberto || !produto) {
    return null;
  }

  const opcoesTipo = [
    {
      value: TipoMovimentacaoEstoque.SaidaPorVenda,
      label: "Saída por venda",
      descricao: "Venda do produto no PDV.",
      icon: ArrowUpFromLine,
    },
    {
      value: TipoMovimentacaoEstoque.EntradaPorCompra,
      label: "Entrada por compra",
      descricao: "Recebimento de compra de fornecedor.",
      icon: ArrowDownToLine,
    },
    {
      value: TipoMovimentacaoEstoque.AjustePorPerdaAvaria,
      label: "Ajuste por perda/avaria",
      descricao: "Baixa por dano, perda ou avaria.",
      icon: ArrowUpFromLine,
    },
    {
      value: TipoMovimentacaoEstoque.EntradaPorCancelamentoVenda,
      label: "Entrada por cancelamento de venda",
      descricao: "Reintegração de itens devolvidos ou cancelados.",
      icon: ArrowDownToLine,
    },
    {
      value: TipoMovimentacaoEstoque.AjusteManualEntrada,
      label: "Ajuste manual de entrada",
      descricao: "Correção positiva manual do estoque.",
      icon: ArrowDownToLine,
    },
    {
      value: TipoMovimentacaoEstoque.AjusteManualSaida,
      label: "Ajuste manual de saída",
      descricao: "Correção negativa manual do estoque.",
      icon: ArrowUpFromLine,
    },
  ];

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="md"
      titulo="Movimentar estoque"
      descricao={`Ajuste o estoque de ${produto.nome}.`}
      icon={Layers3}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-movimentar-estoque"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && <LoaderCircle size={17} className="animate-spin" />}
            {loading ? "Registrando..." : "Salvar movimentação"}
          </button>
        </>
      }
    >
      <form id="form-movimentar-estoque" onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="mb-3 text-sm font-semibold text-[var(--text-strong)]">Estoque atual</p>

          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
            {produto.estoqueAtual} unidades disponíveis
          </div>
        </div>

        <div>
          <label htmlFor="tipoMovimentacaoEstoque" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
            Tipo de movimentação
          </label>

          <select
            id="tipoMovimentacaoEstoque"
            value={tipoMovimentacao}
            onChange={(event) => setTipoMovimentacao(Number(event.target.value) as TipoMovimentacaoEstoque)}
            disabled={loading}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">Selecione</option>
            {opcoesTipo.map((opcao) => (
              <option key={opcao.value} value={opcao.value}>
                {opcao.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quantidadeEstoque" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
            Quantidade
          </label>

          <input
            ref={quantidadeInputRef}
            id="quantidadeEstoque"
            type="number"
            min="0.01"
            step="0.01"
            value={quantidade}
            onChange={(event) => setQuantidade(event.target.value)}
            disabled={loading}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <div>
          <label htmlFor="observacaoEstoque" className="mb-2 block text-sm font-semibold text-[var(--text-strong)]">
            Observação (opcional)
          </label>

          <textarea
            id="observacaoEstoque"
            value={observacao}
            onChange={(event) => setObservacao(event.target.value)}
            rows={3}
            disabled={loading}
            placeholder="Ex: Ajuste por contagem, compra do fornecedor X..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            {erro}
          </div>
        )}
      </form>
    </ModalBase>
  );
}
