import {
  Banknote,
  CreditCard,
  LoaderCircle,
  Plus,
  Trash2,
  WalletCards,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CurrencyInput,
  converterMoedaParaNumero,
} from "../../../components/CurrencyInput";

import { ModalBase } from "../../../components/ModalBase";

import {
  FormaPagamento,
  type CriarPagamentoRequest,
} from "../../../types";

import { usePdvStore } from "../store/pdv-store";

interface PagamentoModalProps {
  aberto: boolean;
  onClose: () => void;
  onConfirmar: () => void | Promise<void>;
}

interface OpcaoFormaPagamento {
  valor: FormaPagamento;
  descricao: string;
}

const formasPagamento: OpcaoFormaPagamento[] = [
  {
    valor: FormaPagamento.Dinheiro,
    descricao: "Dinheiro",
  },
  {
    valor: FormaPagamento.Pix,
    descricao: "PIX",
  },
  {
    valor: FormaPagamento.CartaoDebito,
    descricao: "Cartão de débito",
  },
  {
    valor: FormaPagamento.CartaoCredito,
    descricao: "Cartão de crédito",
  },
  {
    valor: FormaPagamento.Crediario,
    descricao: "Crediário",
  },
  {
    valor: FormaPagamento.Cheque,
    descricao: "Cheque",
  },
  {
    valor: FormaPagamento.ValeAlimentacao,
    descricao: "Vale-alimentação",
  },
  {
    valor: FormaPagamento.ValeRefeicao,
    descricao: "Vale-refeição",
  },
  {
    valor: FormaPagamento.ValePresente,
    descricao: "Vale-presente",
  },
  {
    valor: FormaPagamento.ValeCombustivel,
    descricao: "Vale-combustível",
  },
  {
    valor: FormaPagamento.BoletoBancario,
    descricao: "Boleto bancário",
  },
  {
    valor: FormaPagamento.Outros,
    descricao: "Outros",
  },
];

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarValorParaInput(valor: number): string {
  if (!Number.isFinite(valor) || valor <= 0) {
    return "";
  }

  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor);
}

function obterDescricaoFormaPagamento(
  formaPagamento: FormaPagamento
): string {
  return (
    formasPagamento.find(
      (forma) => forma.valor === formaPagamento
    )?.descricao ?? "Forma de pagamento"
  );
}

function obterIconeFormaPagamento(
  formaPagamento: FormaPagamento
) {
  if (formaPagamento === FormaPagamento.Dinheiro) {
    return Banknote;
  }

  if (
    formaPagamento === FormaPagamento.CartaoCredito ||
    formaPagamento === FormaPagamento.CartaoDebito
  ) {
    return CreditCard;
  }

  return WalletCards;
}

export function PagamentoModal({
  aberto,
  onClose,
  onConfirmar,
}: PagamentoModalProps) {
  const cliente = usePdvStore(
    (state) => state.cliente
  );

  const pagamentos = usePdvStore(
    (state) => state.pagamentos
  );

  const adicionarPagamento = usePdvStore(
    (state) => state.adicionarPagamento
  );

  const removerPagamento = usePdvStore(
    (state) => state.removerPagamento
  );

  const obterTotal = usePdvStore(
    (state) => state.obterTotal
  );

  const obterTotalPago = usePdvStore(
    (state) => state.obterTotalPago
  );

  const obterTroco = usePdvStore(
    (state) => state.obterTroco
  );

  const valorInputRef =
    useRef<HTMLInputElement>(null);

  const [formaPagamento, setFormaPagamento] =
    useState<FormaPagamento>(
      FormaPagamento.Dinheiro
    );

  const [valorPagamento, setValorPagamento] =
    useState("");

  const [erro, setErro] = useState<string | null>(
    null
  );

  const [confirmando, setConfirmando] =
    useState(false);

  const totalVenda = obterTotal();
  const totalPago = obterTotalPago();
  const troco = obterTroco();

  const pagamentoSelecionado = pagamentos.find(
    (pagamento) =>
      pagamento.formaPagamento === formaPagamento
  );

  const totalPagoSemPagamentoSelecionado =
    totalPago -
    (pagamentoSelecionado?.valor ?? 0);

  const valorRestante = Math.max(
    totalVenda - totalPago,
    0
  );

  const valorRestanteSemPagamentoSelecionado =
    Math.max(
      totalVenda -
        totalPagoSemPagamentoSelecionado,
      0
    );

  const valorPagamentoNumero =
    converterMoedaParaNumero(valorPagamento);

  const valorPagamentoValido =
    Number.isFinite(valorPagamentoNumero) &&
    valorPagamentoNumero > 0;

  const valorEmDinheiro =
    formaPagamento === FormaPagamento.Dinheiro;

  const crediarioValido =
    formaPagamento !== FormaPagamento.Crediario ||
    Boolean(cliente);

  const valorPodeUltrapassarRestante =
    valorEmDinheiro ||
    valorPagamentoNumero <=
      valorRestanteSemPagamentoSelecionado;

  const totalComPagamentoAtual =
    totalPagoSemPagamentoSelecionado +
    valorPagamentoNumero;

  const pagamentoAtualCompletaVenda =
    totalVenda > 0 &&
    valorPagamentoValido &&
    crediarioValido &&
    valorPodeUltrapassarRestante &&
    totalComPagamentoAtual >= totalVenda;

  const pagamentoJaCompleto =
    totalVenda > 0 &&
    totalPago >= totalVenda;

  const podeFinalizar =
    pagamentoJaCompleto ||
    pagamentoAtualCompletaVenda;

  const formasJaUtilizadas = useMemo(
    () =>
      new Set(
        pagamentos.map(
          (pagamento) =>
            pagamento.formaPagamento
        )
      ),
    [pagamentos]
  );

  /*
   * LOG PRINCIPAL
   *
   * Esse log mostra exatamente quais valores
   * estão determinando o estado do botão.
   */
  console.log("PAGAMENTO MODAL", {
    aberto,

    totalVenda,
    totalPago,
    troco,
    valorRestante,

    formaPagamento,
    valorPagamento,
    valorPagamentoNumero,

    pagamentoSelecionado,

    totalPagoSemPagamentoSelecionado,
    valorRestanteSemPagamentoSelecionado,

    valorPagamentoValido,
    valorEmDinheiro,
    crediarioValido,
    valorPodeUltrapassarRestante,

    totalComPagamentoAtual,
    pagamentoAtualCompletaVenda,
    pagamentoJaCompleto,

    podeFinalizar,

    pagamentos,
  });

  useEffect(() => {
    if (!aberto) {
      return;
    }

    console.log(
      "PAGAMENTO MODAL: abrindo modal",
      {
        totalVenda,
        totalPago,
        valorRestante,
        pagamentos,
      }
    );

    setErro(null);

    const pagamentoAtual = pagamentos.find(
      (pagamento) =>
        pagamento.formaPagamento ===
        formaPagamento
    );

    if (pagamentoAtual) {
      setValorPagamento(
        formatarValorParaInput(
          pagamentoAtual.valor
        )
      );
    } else {
      setValorPagamento(
        formatarValorParaInput(valorRestante)
      );
    }

    const timeout = window.setTimeout(() => {
      valorInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  function handleClose() {
    console.log(
      "PAGAMENTO MODAL: fechar"
    );

    if (confirmando) {
      return;
    }

    setErro(null);
    setValorPagamento("");

    onClose();
  }

  function handleFormaPagamentoChange(
    novaFormaPagamento: FormaPagamento
  ) {
    console.log(
      "PAGAMENTO MODAL: alterando forma",
      {
        de: formaPagamento,
        para: novaFormaPagamento,
      }
    );

    setFormaPagamento(novaFormaPagamento);
    setErro(null);

    const pagamentoExistente = pagamentos.find(
      (pagamento) =>
        pagamento.formaPagamento ===
        novaFormaPagamento
    );

    if (pagamentoExistente) {
      setValorPagamento(
        formatarValorParaInput(
          pagamentoExistente.valor
        )
      );

      window.setTimeout(() => {
        valorInputRef.current?.focus();
      }, 50);

      return;
    }

    setValorPagamento(
      formatarValorParaInput(valorRestante)
    );

    window.setTimeout(() => {
      valorInputRef.current?.focus();
    }, 50);
  }

  function obterPagamentoAtual():
    | CriarPagamentoRequest
    | null {
    const valor =
      converterMoedaParaNumero(valorPagamento);

    console.log(
      "PAGAMENTO MODAL: obterPagamentoAtual",
      {
        formaPagamento,
        valorPagamento,
        valor,
        totalVenda,
        totalPago,
        valorRestante,
      }
    );

    if (!Number.isFinite(valor) || valor <= 0) {
      setErro(
        "Informe um valor de pagamento maior que zero."
      );

      return null;
    }

    if (
      formaPagamento === FormaPagamento.Crediario &&
      !cliente
    ) {
      setErro(
        "Selecione um cliente para utilizar o crediário."
      );

      return null;
    }

    const pagamentoAtual = pagamentos.find(
      (pagamento) =>
        pagamento.formaPagamento ===
        formaPagamento
    );

    const totalPagoSemPagamentoAtual =
      totalPago -
      (pagamentoAtual?.valor ?? 0);

    const valorRestanteSemPagamentoAtual =
      Math.max(
        totalVenda -
          totalPagoSemPagamentoAtual,
        0
      );

    const podeUltrapassarRestante =
      formaPagamento === FormaPagamento.Dinheiro;

    if (
      !podeUltrapassarRestante &&
      valor > valorRestanteSemPagamentoAtual
    ) {
      setErro(
        "Este pagamento não pode ultrapassar o valor restante da venda."
      );

      return null;
    }

    return {
      formaPagamento,
      valor,
    };
  }

  function handleAdicionarPagamento(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    console.log(
      "PAGAMENTO MODAL: adicionar pagamento"
    );

    const pagamento = obterPagamentoAtual();

    if (!pagamento) {
      console.log(
        "PAGAMENTO MODAL: pagamento inválido"
      );

      return;
    }

    const pagamentoExistente = pagamentos.find(
      (item) =>
        item.formaPagamento ===
        pagamento.formaPagamento
    );

    const totalPagoSemPagamentoAtual =
      totalPago -
      (pagamentoExistente?.valor ?? 0);

    const novoTotalPago =
      totalPagoSemPagamentoAtual +
      pagamento.valor;

    const novoValorRestante = Math.max(
      totalVenda - novoTotalPago,
      0
    );

    console.log(
      "PAGAMENTO MODAL: novo pagamento",
      {
        pagamento,
        totalPagoSemPagamentoAtual,
        novoTotalPago,
        novoValorRestante,
      }
    );

    try {
      adicionarPagamento(pagamento);

      setErro(null);

      setValorPagamento(
        formatarValorParaInput(
          novoValorRestante
        )
      );
    } catch (error) {
      console.error(
        "PAGAMENTO MODAL: erro ao adicionar",
        error
      );

      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível adicionar o pagamento."
      );
    }
  }

  function handleRemoverPagamento(
    formaPagamentoRemover: FormaPagamento
  ) {
    console.log(
      "PAGAMENTO MODAL: remover pagamento",
      {
        formaPagamentoRemover,
      }
    );

    removerPagamento(formaPagamentoRemover);
    setErro(null);

    const pagamentoRemovido = pagamentos.find(
      (pagamento) =>
        pagamento.formaPagamento ===
        formaPagamentoRemover
    );

    const totalAposRemocao =
      totalPago -
      (pagamentoRemovido?.valor ?? 0);

    const restanteAposRemocao = Math.max(
      totalVenda - totalAposRemocao,
      0
    );

    if (
      formaPagamento ===
      formaPagamentoRemover
    ) {
      setValorPagamento(
        formatarValorParaInput(
          restanteAposRemocao
        )
      );
    }
  }

  async function handleConfirmar() {
    console.log(
      "PAGAMENTO MODAL: CONFIRMAR",
      {
        confirmando,
        podeFinalizar,
        pagamentoJaCompleto,
        pagamentoAtualCompletaVenda,
        totalVenda,
        totalPago,
        valorPagamento,
        valorPagamentoNumero,
        pagamentos,
      }
    );

    if (confirmando || !podeFinalizar) {
      console.log(
        "PAGAMENTO MODAL: confirmação bloqueada",
        {
          confirmando,
          podeFinalizar,
        }
      );

      return;
    }

    if (!pagamentoJaCompleto) {
      const pagamento = obterPagamentoAtual();

      if (!pagamento) {
        console.log(
          "PAGAMENTO MODAL: sem pagamento atual"
        );

        return;
      }

      try {
        adicionarPagamento(pagamento);
      } catch (error) {
        console.error(
          "PAGAMENTO MODAL: erro ao adicionar pagamento na confirmação",
          error
        );

        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível adicionar o pagamento."
        );

        return;
      }
    }

    setErro(null);
    setConfirmando(true);

    console.log(
      "PAGAMENTO MODAL: chamando onConfirmar"
    );

    try {
      await onConfirmar();

      console.log(
        "PAGAMENTO MODAL: onConfirmar concluído"
      );
    } catch (error) {
      console.error(
        "PAGAMENTO MODAL: erro na finalização",
        error
      );

      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível finalizar a venda."
      );
    } finally {
      setConfirmando(false);
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={confirmando}
      largura="lg"
      titulo="Pagamento da venda"
      descricao={
        pagamentoJaCompleto
          ? "Pagamento completo. Confirme para concluir a operação."
          : "Informe uma ou mais formas de pagamento para fechar a venda."
      }
      icon={WalletCards}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={confirmando}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleConfirmar}
            disabled={
              confirmando ||
              !podeFinalizar
            }
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {confirmando && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {confirmando
              ? "Finalizando..."
              : "Finalizar venda"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Total da venda
            </p>

            <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(totalVenda)}
            </strong>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Total pago
            </p>

            <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
              {formatadorMoeda.format(totalPago)}
            </strong>
          </div>

          <div
            className={[
              "rounded-lg border p-4",
              troco > 0
                ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                : "border-[var(--border)] bg-[var(--surface-secondary)]",
            ].join(" ")}
          >
            <p
              className={[
                "text-xs font-medium uppercase tracking-wide",
                troco > 0
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-[var(--text-muted)]",
              ].join(" ")}
            >
              {troco > 0
                ? "Troco"
                : "Restante"}
            </p>

            <strong
              className={[
                "mt-1 block text-lg font-semibold",
                troco > 0
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-[var(--text-strong)]",
              ].join(" ")}
            >
              {formatadorMoeda.format(
                troco > 0
                  ? troco
                  : valorRestante
              )}
            </strong>
          </div>
        </div>

        <form
          onSubmit={handleAdicionarPagamento}
          className="space-y-4 rounded-lg border border-[var(--border)] p-4"
        >
          <div>
            <label
              htmlFor="formaPagamento"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Forma de pagamento
            </label>

            <select
              id="formaPagamento"
              name="formaPagamento"
              value={formaPagamento}
              onChange={(event) =>
                handleFormaPagamentoChange(
                  Number(
                    event.target.value
                  ) as FormaPagamento
                )
              }
              disabled={confirmando}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {formasPagamento.map(
                (forma) => (
                  <option
                    key={forma.valor}
                    value={forma.valor}
                  >
                    {forma.descricao}
                    {formasJaUtilizadas.has(
                      forma.valor
                    )
                      ? " — já adicionada"
                      : ""}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="valorPagamento"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Valor
            </label>

            <CurrencyInput
              ref={valorInputRef}
              id="valorPagamento"
              name="valorPagamento"
              value={valorPagamento}
              onChange={(valor) => {
                setValorPagamento(valor);

                if (erro) {
                  setErro(null);
                }
              }}
              placeholder="0,00"
              autoComplete="off"
              disabled={confirmando}
            />
          </div>

          <button
            type="submit"
            disabled={
              confirmando ||
              !valorPagamento ||
              totalVenda <= 0
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />

            {formasJaUtilizadas.has(
              formaPagamento
            )
              ? "Atualizar pagamento"
              : "Adicionar pagamento"}
          </button>
        </form>

        {pagamentos.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-[var(--border)]">
            <div className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Pagamentos informados
              </p>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {pagamentos.map(
                (pagamento) => {
                  const Icon =
                    obterIconeFormaPagamento(
                      pagamento.formaPagamento
                    );

                  return (
                    <div
                      key={
                        pagamento.formaPagamento
                      }
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0">
                          <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                            {obterDescricaoFormaPagamento(
                              pagamento.formaPagamento
                            )}
                          </strong>

                          <span className="mt-1 block text-xs text-[var(--text-muted)]">
                            Pagamento informado
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <strong className="text-sm font-semibold text-[var(--text-strong)]">
                          {formatadorMoeda.format(
                            pagamento.valor
                          )}
                        </strong>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoverPagamento(
                              pagamento.formaPagamento
                            )
                          }
                          disabled={confirmando}
                          aria-label={`Remover pagamento em ${obterDescricaoFormaPagamento(
                            pagamento.formaPagamento
                          )}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        )}

        {erro && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            {erro}
          </div>
        )}
      </div>
    </ModalBase>
  );
}