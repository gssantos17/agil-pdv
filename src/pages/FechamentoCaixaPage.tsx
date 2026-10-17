import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  LockKeyhole,
  ReceiptText,
  ShoppingBag,
  UserRound,
  WalletCards,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import { toast } from "sonner";

import {
  CurrencyInput,
} from "../components/CurrencyInput";
import { converterMoedaParaNumero } from "../utils/currency";

import { FecharCaixaModal } from "../feature/caixa/components/FecharCaixaModal";

import {
  calcularConferenciaFechamento,
} from "../feature/caixa/utils/calcularFechamentoCaixa";

import { caixaService } from "../services/caixaService";

import {
  FormaPagamento,
  StatusVenda,
  TipoMovimentacaoCaixa,
  type ResumoFechamentoCaixa,
} from "../types";

const formatadorMoeda =
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const formatadorData =
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

function obterDescricaoFormaPagamento(
  formaPagamento: number | string
): string {
  const codigo =
    Number(formaPagamento);

  switch (codigo) {
    case FormaPagamento.Dinheiro:
      return "Dinheiro";

    case FormaPagamento.Cheque:
      return "Cheque";

    case FormaPagamento.CartaoCredito:
      return "Cartão de crédito";

    case FormaPagamento.CartaoDebito:
      return "Cartão de débito";

    case FormaPagamento.Crediario:
      return "Crediário";

    case FormaPagamento.ValeAlimentacao:
      return "Vale-alimentação";

    case FormaPagamento.ValeRefeicao:
      return "Vale-refeição";

    case FormaPagamento.ValePresente:
      return "Vale-presente";

    case FormaPagamento.ValeCombustivel:
      return "Vale-combustível";

    case FormaPagamento.BoletoBancario:
      return "Boleto bancário";

    case FormaPagamento.Pix:
      return "PIX";

    case FormaPagamento.Outros:
      return "Outros";

    default:
      return "Forma de pagamento";
  }
}

function obterDescricaoMovimentacao(
  tipo: TipoMovimentacaoCaixa
) {
  switch (tipo) {
    case TipoMovimentacaoCaixa.Sangria:
      return "Sangria";

    case TipoMovimentacaoCaixa.Suprimento:
      return "Suprimento";

    case TipoMovimentacaoCaixa.RecebimentoFiado:
      return "Recebimento de fiado";

    case TipoMovimentacaoCaixa.PagamentoDespesa:
      return "Pagamento de despesa";

    default:
      return "Movimentação";
  }
}

function movimentacaoEntrada(
  tipo: TipoMovimentacaoCaixa
) {
  return (
    tipo ===
      TipoMovimentacaoCaixa.Suprimento ||
    tipo ===
      TipoMovimentacaoCaixa.RecebimentoFiado
  );
}

export function FechamentoCaixaPage() {
  const navigate = useNavigate();

  const [
    resumo,
    setResumo,
  ] =
    useState<ResumoFechamentoCaixa | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    modalFechamentoAberto,
    setModalFechamentoAberto,
  ] = useState(false);

  const [
    valorContado,
    setValorContado,
  ] = useState("");

  const pagamentosPorForma =
    useMemo(() => {
      if (!resumo) {
        return [];
      }

      const totais = new Map<
        string,
        {
          quantidade: number;
          valor: number;
        }
      >();

      resumo.vendas
        .filter(
          (venda) =>
            venda.status ===
            StatusVenda.Concluida
        )
        .flatMap(
          (venda) =>
            venda.pagamentos
        )
        .forEach(
          (pagamento) => {
            const codigo =
              pagamento.codigoFormaPagamento;

            const atual =
              totais.get(codigo) ?? {
                quantidade: 0,
                valor: 0,
              };

            totais.set(
              codigo,
              {
                quantidade:
                  atual.quantidade + 1,
                valor:
                  atual.valor +
                  pagamento.valor,
              }
            );
          }
        );

      return Array.from(
        totais.entries()
      ).map(
        ([
          formaPagamento,
          dados,
        ]) => ({
          formaPagamento,
          ...dados,
        })
      );
    }, [resumo]);

  useEffect(() => {
    let ativo = true;

    async function carregarResumo() {
      try {
        setLoading(true);

        const resultado =
          await caixaService
            .buscarResumoFechamento();

        if (!ativo) {
          return;
        }

        setResumo(resultado);
      } catch (error) {
        console.error(
          "Erro ao carregar resumo do fechamento:",
          error
        );

        if (ativo) {
          toast.error(
            "Não foi possível carregar o resumo do caixa."
          );
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    void carregarResumo();

    return () => {
      ativo = false;
    };
  }, []);

  function handleVoltar() {
    navigate("/caixa");
  }

  function handleFecharConfirmacaoFechamento() {
    setModalFechamentoAberto(false);
  }

  function handleCaixaFechado() {
    navigate("/", {
      replace: true,
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
          <LoaderCircle
            size={19}
            className="animate-spin"
          />

          Carregando resumo do caixa...
        </div>
      </div>
    );
  }

  if (!resumo) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-sm)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
            <WalletCards size={22} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-[var(--text-strong)]">
            Resumo indisponível
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
            Não foi possível localizar um caixa aberto para fechamento.
          </p>

          <button
            type="button"
            onClick={handleVoltar}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
          >
            <ArrowLeft size={17} />
            Voltar para o caixa
          </button>
        </section>
      </div>
    );
  }

  const valorContadoNumerico =
    converterMoedaParaNumero(
      valorContado
    );

  const possuiValorContado =
    valorContado.trim().length > 0 &&
    /\d/.test(valorContado) &&
    Number.isFinite(
      valorContadoNumerico
    ) &&
    valorContadoNumerico >= 0;

 const conferencia =
  possuiValorContado
    ? calcularConferenciaFechamento(
        resumo.valorCalculado,
        valorContadoNumerico
      )
    : null;

  function handleAbrirConfirmacaoFechamento() {
    if (!possuiValorContado) {
      return;
    }

    setModalFechamentoAberto(true);
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Operação
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
            Fechamento de caixa
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
            Confira o resumo financeiro, os pagamentos e as operações
            antes de encerrar o caixa.
          </p>
        </header>

        <section className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                <WalletCards size={22} />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold text-[var(--text-strong)]">
                    Caixa #{resumo.caixaId}
                  </h2>

                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-current" />
                    Aberto
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <UserRound size={14} />
                    {resumo.nomeUsuario}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock size={14} />

                    {formatadorData.format(
                      new Date(
                        resumo.dataAbertura
                      )
                    )}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleVoltar}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
            >
              <ArrowLeft size={17} />
              Revisar caixa
            </button>
          </div>
        </section>

        <section className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Vendas concluídas
            </p>

            <strong className="mt-1 block text-xl font-semibold text-[var(--text-strong)]">
              {resumo.quantidadeVendasConcluidas}
            </strong>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {resumo.quantidadeVendasCanceladas} cancelada
              {resumo.quantidadeVendasCanceladas !== 1
                ? "s"
                : ""}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Total vendido
            </p>

            <strong className="mt-1 block text-xl font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                resumo.totalVendas
              )}
            </strong>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Vendas concluídas
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Pagamentos
            </p>

            <strong className="mt-1 block text-xl font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                resumo.totalPagamentos
              )}
            </strong>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {resumo.quantidadePagamentos} registro
              {resumo.quantidadePagamentos !== 1
                ? "s"
                : ""}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Movimentações
            </p>

            <strong className="mt-1 block text-xl font-semibold text-[var(--text-strong)]">
              {resumo.quantidadeMovimentacoes}
            </strong>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Entradas e retiradas
            </p>
          </div>
        </section>

        <section className="mb-5 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <header className="border-b border-[var(--border)] px-5 py-4">
            <h2 className="text-sm font-semibold text-[var(--text-strong)]">
              Resumo financeiro
            </h2>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Composição financeira registrada durante a operação.
            </p>
          </header>

          <div className="grid gap-px bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-[var(--surface)] p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Valor de abertura
              </p>

              <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  resumo.valorAbertura
                )}
              </strong>
            </div>

            <div className="bg-[var(--surface)] p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Pagamentos recebidos
              </p>

              <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  resumo.totalPagamentos
                )}
              </strong>
            </div>

            <div className="bg-[var(--surface)] p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Suprimentos
              </p>

              <strong className="mt-1 block text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                +{" "}
                {formatadorMoeda.format(
                  resumo.totalSuprimentos
                )}
              </strong>
            </div>

            <div className="bg-[var(--surface)] p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Recebimentos de fiado
              </p>

              <strong className="mt-1 block text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                +{" "}
                {formatadorMoeda.format(
                  resumo.totalRecebimentosFiado
                )}
              </strong>
            </div>

            <div className="bg-[var(--surface)] p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Sangrias
              </p>

              <strong className="mt-1 block text-lg font-semibold text-red-600 dark:text-red-400">
                -{" "}
                {formatadorMoeda.format(
                  resumo.totalSangrias
                )}
              </strong>
            </div>

            <div className="bg-[var(--surface)] p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Pagamentos de despesa
              </p>

              <strong className="mt-1 block text-lg font-semibold text-red-600 dark:text-red-400">
                -{" "}
                {formatadorMoeda.format(
                  resumo.totalPagamentosDespesa
                )}
              </strong>
            </div>
          </div>

          <div className="border-t border-[var(--border)] bg-[var(--surface-secondary)] px-5 py-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Saldo calculado
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                  Valor esperado conforme as operações registradas no sistema.
                </p>
              </div>

              <strong className="text-2xl font-semibold tracking-tight text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  resumo.valorCalculado
                )}
              </strong>
            </div>
          </div>
        </section>

        <section className="mb-5 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-strong)]">
                Formas de pagamento
              </h2>

              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Composição dos pagamentos das vendas concluídas.
              </p>
            </div>

            <strong className="text-sm font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(
                resumo.totalPagamentos
              )}
            </strong>
          </header>

          {pagamentosPorForma.length === 0 ? (
            <div className="flex min-h-32 items-center justify-center px-5 text-center">
              <p className="text-sm text-[var(--text-muted)]">
                Nenhum pagamento registrado neste caixa.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {pagamentosPorForma.map(
                (pagamento) => (
                  <div
                    key={
                      pagamento.formaPagamento
                    }
                    className="flex items-center justify-between gap-5 px-5 py-4"
                  >
                    <div>
                      <strong className="text-sm font-semibold text-[var(--text-strong)]">
                        {obterDescricaoFormaPagamento(
                          pagamento.formaPagamento
                        )}
                      </strong>

                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {pagamento.quantidade} pagamento
                        {pagamento.quantidade !== 1
                          ? "s"
                          : ""}
                      </p>
                    </div>

                    <strong className="text-sm font-semibold text-[var(--text-strong)]">
                      {formatadorMoeda.format(
                        pagamento.valor
                      )}
                    </strong>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        <div className="mb-5 grid gap-5 lg:grid-cols-2">
          <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-strong)]">
                  Vendas
                </h2>

                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Operações realizadas neste caixa.
                </p>
              </div>

              <span className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
                {resumo.vendas.length}
              </span>
            </header>

            {resumo.vendas.length === 0 ? (
              <div className="flex min-h-44 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
                  <ShoppingBag size={20} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[var(--text-strong)]">
                  Nenhuma venda
                </h3>

                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Não há vendas registradas neste caixa.
                </p>
              </div>
            ) : (
              <div className="max-h-[420px] divide-y divide-[var(--border)] overflow-auto">
                {resumo.vendas.map(
                  (venda) => {
                    const cancelada =
                      venda.status ===
                      StatusVenda.Cancelada;

                    return (
                      <div
                        key={venda.id}
                        className="flex items-start gap-4 px-5 py-4 transition hover:bg-[var(--surface-secondary)]"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                          <ReceiptText size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <strong className="text-sm font-semibold text-[var(--text-strong)]">
                                  Venda #{venda.numeroSequencial}
                                </strong>

                                <span
                                  className={[
                                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                                    cancelada
                                      ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
                                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300",
                                  ].join(" ")}
                                >
                                  {cancelada
                                    ? "Cancelada"
                                    : "Concluída"}
                                </span>
                              </div>

                              <p className="mt-1 text-xs text-[var(--text-muted)]">
                                {formatadorData.format(
                                  new Date(
                                    venda.dataHora
                                  )
                                )}
                              </p>

                              <p className="mt-1 text-xs text-[var(--text-muted)]">
                                {venda.pagamentos.length} pagamento
                                {venda.pagamentos.length !== 1
                                  ? "s"
                                  : ""}
                              </p>
                              {venda.enderecoEntrega && (
                                <p className="mt-1 text-xs font-medium text-[var(--text-strong)]">
                                  Entrega: {venda.enderecoEntrega}
                                </p>
                              )}
                            </div>

                            <strong
                              className={[
                                "shrink-0 text-sm font-semibold",
                                cancelada
                                  ? "text-[var(--text-muted)] line-through"
                                  : "text-[var(--text-strong)]",
                              ].join(" ")}
                            >
                              {formatadorMoeda.format(
                                venda.total
                              )}
                            </strong>
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
            <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-strong)]">
                  Movimentações
                </h2>

                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Entradas e retiradas realizadas durante a operação.
                </p>
              </div>

              <span className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
                {resumo.movimentacoes.length}
              </span>
            </header>

            {resumo.movimentacoes.length === 0 ? (
              <div className="flex min-h-44 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
                  <ReceiptText size={20} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[var(--text-strong)]">
                  Nenhuma movimentação
                </h3>

                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Não existem entradas ou retiradas adicionais neste caixa.
                </p>
              </div>
            ) : (
              <div className="max-h-[420px] divide-y divide-[var(--border)] overflow-auto">
                {resumo.movimentacoes.map(
                  (movimentacao) => {
                    const entrada =
                      movimentacaoEntrada(
                        movimentacao.tipo
                      );

                    const Icon =
                      entrada
                        ? ArrowDownToLine
                        : ArrowUpFromLine;

                    return (
                      <div
                        key={movimentacao.id}
                        className="flex items-start gap-4 px-5 py-4 transition hover:bg-[var(--surface-secondary)]"
                      >
                        <div
                          className={[
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                            entrada
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                              : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
                          ].join(" ")}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <strong className="text-sm font-semibold text-[var(--text-strong)]">
                                  {obterDescricaoMovimentacao(
                                    movimentacao.tipo
                                  )}
                                </strong>

                                <span className="text-xs text-[var(--text-muted)]">
                                  #{movimentacao.id}
                                </span>
                              </div>

                              <p className="mt-1 text-xs text-[var(--text-muted)]">
                                {formatadorData.format(
                                  new Date(
                                    movimentacao.dataHora
                                  )
                                )}
                              </p>
                            </div>

                            <strong
                              className={[
                                "shrink-0 text-sm font-semibold",
                                entrada
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-red-600 dark:text-red-400",
                              ].join(" ")}
                            >
                              {entrada
                                ? "+ "
                                : "- "}

                              {formatadorMoeda.format(
                                movimentacao.valor
                              )}
                            </strong>
                          </div>

                          {movimentacao.observacao && (
                            <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">
                              {movimentacao.observacao}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </section>
        </div>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <header className="border-b border-[var(--border)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Conferência de fechamento
            </h2>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Informe o valor contado para comparar com o saldo esperado.
            </p>
          </header>

          <div className="p-5">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
              <div>
                <label
                  htmlFor="valorContado"
                  className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
                >
                  Valor contado no caixa
                </label>

                <CurrencyInput
                  id="valorContado"
                  name="valorContado"
                  value={valorContado}
                  onChange={setValorContado}
                  placeholder="0,00"
                  autoComplete="off"
                />

                <p className="mt-2 max-w-xl text-xs leading-5 text-[var(--text-muted)]">
                  Informe o valor encontrado durante a contagem.
                  A diferença será calculada automaticamente.
                </p>
                {valorContado.trim().length > 0 && !possuiValorContado && (
                  <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">
                    Informe um valor contado finito e não negativo.
                  </p>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-[var(--border)]">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="text-sm text-[var(--text-muted)]">
                    Saldo esperado
                  </span>

                  <strong className="text-sm font-semibold text-[var(--text-strong)]">
                    {formatadorMoeda.format(
                      resumo.valorCalculado
                    )}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] px-4 py-3">
                  <span className="text-sm text-[var(--text-muted)]">
                    Valor contado
                  </span>

                  <strong className="text-sm font-semibold text-[var(--text-strong)]">
                    {possuiValorContado
                      ? formatadorMoeda.format(
                          valorContadoNumerico
                        )
                      : "—"}
                  </strong>
                </div>

                <div className="border-t border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-[var(--text-strong)]">
                      Diferença
                    </span>

                    <strong
                      className={[
                        "text-lg font-semibold",
                        !conferencia
                          ? "text-[var(--text-muted)]"
                          : conferencia.situacao ===
                              "correto"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : conferencia.situacao ===
                                "sobra"
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-red-600 dark:text-red-400",
                      ].join(" ")}
                    >
                      {conferencia
                        ? formatadorMoeda.format(
                            conferencia.diferenca
                          )
                        : "—"}
                    </strong>
                  </div>

                  {conferencia && (
                    <div
                      className={[
                        "mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs font-medium",
                        conferencia.situacao ===
                        "correto"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                          : conferencia.situacao ===
                              "sobra"
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                            : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300",
                      ].join(" ")}
                    >
                      {conferencia.situacao ===
                      "correto" ? (
                        <CheckCircle2
                          size={16}
                          className="shrink-0"
                        />
                      ) : (
                        <CircleAlert
                          size={16}
                          className="shrink-0"
                        />
                      )}

                      <span>
                        {conferencia.situacao ===
                        "correto"
                          ? "O valor contado corresponde ao saldo esperado."
                          : conferencia.situacao ===
                              "sobra"
                            ? "Existe uma sobra em relação ao saldo esperado."
                            : "Existe uma falta em relação ao saldo esperado."}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center">
              <p className="max-w-xl text-xs leading-5 text-[var(--text-muted)]">
                Confira os valores antes de continuar. O fechamento só será
                efetivado após a confirmação final.
              </p>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleVoltar}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
                >
                  <ArrowLeft size={17} />
                  Revisar caixa
                </button>

                <button
                  type="button"
                  onClick={
                    handleAbrirConfirmacaoFechamento
                  }
                  disabled={!possuiValorContado}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
                >
                  <LockKeyhole size={17} />
                  Continuar fechamento
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <FecharCaixaModal
        aberto={modalFechamentoAberto}
        valorFechamentoInformado={
          valorContadoNumerico
        }
        valorEsperado={
          resumo.valorCalculado
        }
        diferenca={
          conferencia?.diferenca ?? 0
        }
        onClose={
          handleFecharConfirmacaoFechamento
        }
        onFechado={
          handleCaixaFechado
        }
      />
    </>
  );
}
