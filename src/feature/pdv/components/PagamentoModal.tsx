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
} from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";

import { ModalBase } from "../../../components/ModalBase";

import {
  deCentavos,
  paraCentavos,
} from "../../../domain/pdv/calculators";
import { pagamentoPermitidoPorVoucher } from "../../../domain/pdv/rules";
import { calcularAcrescimosPagamento, calcularTotalPago, calcularValorComAcrescimoPagamento } from "../../../domain/pdv/calculators";
import { regraPrecoPagamentoService } from "../../../services/regraPrecoPagamentoService";
import { nomeFormaPagamentoRegra } from "../../regra-preco-pagamento/constants";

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
  const regrasPrecoPagamento = usePdvStore((state) => state.regrasPrecoPagamento);
  const definirRegrasPrecoPagamento = usePdvStore((state) => state.definirRegrasPrecoPagamento);

  const voucher = usePdvStore(
    (state) => state.voucher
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
  const obterTotalBase = usePdvStore((state) => state.obterTotalBase);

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
  const [previousOpen, setPreviousOpen] =
    useState(false);
  const [carregandoRegras, setCarregandoRegras] = useState(false);
  const [regrasCarregadas, setRegrasCarregadas] = useState(false);
  const [falhaCarregamentoRegras, setFalhaCarregamentoRegras] = useState(false);

  const totalBaseVenda = obterTotalBase();
  const totalVenda = obterTotal();
  const totalPago = obterTotalPago();
  const totalPagoBase = calcularTotalPago(pagamentos);
  const troco = obterTroco();

  const pagamentosIncompativeisVoucher = useMemo(
    () => voucher
      ? pagamentos.filter((pagamento) => !pagamentoPermitidoPorVoucher(voucher, pagamento.formaPagamento))
      : [],
    [pagamentos, voucher]
  );

  const formaSelecionadaPermitidaVoucher =
    pagamentoPermitidoPorVoucher(voucher, formaPagamento);

  const pagamentoSelecionado = pagamentos.find(
    (pagamento) =>
      pagamento.formaPagamento === formaPagamento
  );

  const totalPagoSemPagamentoSelecionado =
    deCentavos(
      paraCentavos(totalPagoBase) -
        paraCentavos(pagamentoSelecionado?.valor ?? 0)
    );

  const valorRestante = Math.max(
    deCentavos(
      Math.max(
        paraCentavos(totalBaseVenda) -
          paraCentavos(totalPagoBase),
        0
      )
    ),
    0
  );

  const valorRestanteSemPagamentoSelecionado =
    deCentavos(
      Math.max(
        paraCentavos(totalBaseVenda) -
          paraCentavos(totalPagoSemPagamentoSelecionado),
        0
      )
    );

  const valorPagamentoNumero =
    converterMoedaParaNumero(valorPagamento);

  const regraPagamentoAtual = regrasPrecoPagamento.find((regra) => regra.ativo && regra.formaPagamento === formaPagamento);
  const acrescimoPagamentoAtual = regraPagamentoAtual
    ? deCentavos(Math.round(paraCentavos(Math.max(valorPagamentoNumero, 0)) * regraPagamentoAtual.percentualAcrescimo / 100))
    : 0;
  const pagamentosPrevistos = [
    ...pagamentos.filter((pagamento) => pagamento.formaPagamento !== formaPagamento),
    ...(valorPagamentoNumero > 0 ? [{ formaPagamento, valor: valorPagamentoNumero }] : []),
  ];
  const totalFinalPrevisto = deCentavos(
    paraCentavos(totalBaseVenda) + paraCentavos(calcularAcrescimosPagamento(pagamentosPrevistos, regrasPrecoPagamento)),
  );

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
    paraCentavos(totalPagoSemPagamentoSelecionado) +
    paraCentavos(valorPagamentoNumero);

  const pagamentoAtualCompletaVenda =
    totalBaseVenda > 0 &&
    valorPagamentoValido &&
    crediarioValido &&
    valorPodeUltrapassarRestante &&
    totalComPagamentoAtual >= paraCentavos(totalBaseVenda);

  const pagamentoJaCompleto =
    totalBaseVenda > 0 &&
    paraCentavos(totalPagoBase) >=
      paraCentavos(totalBaseVenda);

  const podeFinalizar =
    !carregandoRegras &&
    regrasCarregadas &&
    !falhaCarregamentoRegras &&
    pagamentosIncompativeisVoucher.length === 0 &&
    (pagamentoJaCompleto || pagamentoAtualCompletaVenda);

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

  if (aberto !== previousOpen) {
    setPreviousOpen(aberto);

    if (aberto) {
      setErro(null);
      setValorPagamento(
        formatarValorParaInput(
          pagamentoSelecionado?.valor ?? valorRestante
        )
      );
    }
  }

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setCarregandoRegras(true);
    setRegrasCarregadas(false);
    setFalhaCarregamentoRegras(false);
    void regraPrecoPagamentoService.listarAtivas()
      .then((regras) => {
        definirRegrasPrecoPagamento(regras);
        setRegrasCarregadas(true);
      })
      .catch((error: unknown) => {
        setFalhaCarregamentoRegras(true);
        setErro(error instanceof Error ? error.message : "Não foi possível consultar as regras de acréscimo.");
      })
      .finally(() => setCarregandoRegras(false));
  }, [aberto, definirRegrasPrecoPagamento]);

  useEffect(() => {
    if (!aberto) return;

    const timeout = window.setTimeout(() => {
      valorInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  function handleClose() {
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
    const valor = converterMoedaParaNumero(valorPagamento);

    if (!Number.isFinite(valor) || valor <= 0) {
      setErro(
        "Informe um valor de pagamento maior que zero."
      );

      return null;
    }

    if (voucher && !pagamentoPermitidoPorVoucher(voucher, formaPagamento)) {
      const formasAceitas = voucher.formasPagamento
        .map(obterDescricaoFormaPagamento)
        .join(", ");
      setErro(
        `O voucher ${voucher.codigo} não aceita ${obterDescricaoFormaPagamento(formaPagamento)}. Formas aceitas: ${formasAceitas}.`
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
      paraCentavos(totalPagoBase) -
      paraCentavos(pagamentoAtual?.valor ?? 0);

    const valorRestanteSemPagamentoAtual =
      Math.max(
        paraCentavos(totalBaseVenda) -
          totalPagoSemPagamentoAtual,
        0
      );

    const podeUltrapassarRestante =
      formaPagamento === FormaPagamento.Dinheiro;

    if (
      !podeUltrapassarRestante &&
      paraCentavos(valor) >
        valorRestanteSemPagamentoAtual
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

    const pagamento = obterPagamentoAtual();

    if (!pagamento) {
      return;
    }

    const pagamentoExistente = pagamentos.find(
      (item) =>
        item.formaPagamento ===
        pagamento.formaPagamento
    );

    const totalPagoSemPagamentoAtual =
      paraCentavos(totalPagoBase) -
      paraCentavos(pagamentoExistente?.valor ?? 0);

    const novoTotalPago =
      totalPagoSemPagamentoAtual +
      paraCentavos(pagamento.valor);

    const novoValorRestante = Math.max(
      paraCentavos(totalBaseVenda) - novoTotalPago,
      0
    );
    try {
      adicionarPagamento(pagamento);

      setErro(null);

      setValorPagamento(
        formatarValorParaInput(
          deCentavos(novoValorRestante)
        )
      );
    } catch (error) {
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
    removerPagamento(formaPagamentoRemover);
    setErro(null);

    const pagamentoRemovido = pagamentos.find(
      (pagamento) =>
        pagamento.formaPagamento ===
        formaPagamentoRemover
    );

    const totalAposRemocao =
      paraCentavos(totalPagoBase) -
      paraCentavos(pagamentoRemovido?.valor ?? 0);

    const restanteAposRemocao = Math.max(
      paraCentavos(totalBaseVenda) - totalAposRemocao,
      0
    );

    if (
      formaPagamento ===
      formaPagamentoRemover
    ) {
      setValorPagamento(
        formatarValorParaInput(
          deCentavos(restanteAposRemocao)
        )
      );
    }
  }

  async function handleConfirmar() {
    if (confirmando || !podeFinalizar) {
      return;
    }

    if (!pagamentoJaCompleto) {
      const pagamento = obterPagamentoAtual();

      if (!pagamento) {
        return;
      }

      try {
        adicionarPagamento(pagamento);
      } catch (error) {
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

    try {
      await onConfirmar();
    } catch (error) {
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
              {formatadorMoeda.format(totalFinalPrevisto)}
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
            {voucher && !formaSelecionadaPermitidaVoucher && (
              <p role="status" className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                O voucher {voucher.codigo} não aceita esta forma de pagamento. Aceitas: {voucher.formasPagamento.map(obterDescricaoFormaPagamento).join(", ")}.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="valorPagamento"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Valor
            </label>

            <p className="mb-2 text-xs text-[var(--text-muted)]">
              Informe a parte do total destinada a esta forma de pagamento, antes de eventual acréscimo.
            </p>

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
            {regraPagamentoAtual && acrescimoPagamentoAtual > 0 && (
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {nomeFormaPagamentoRegra[formaPagamento] ?? "Esta forma"}: acréscimo de {regraPagamentoAtual.percentualAcrescimo}% ({formatadorMoeda.format(acrescimoPagamentoAtual)}). O valor final desta parcela será {formatadorMoeda.format(deCentavos(paraCentavos(valorPagamentoNumero) + paraCentavos(acrescimoPagamentoAtual)))}.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={
              confirmando ||
              !valorPagamento ||
              totalVenda <= 0 ||
              carregandoRegras ||
              !regrasCarregadas ||
              falhaCarregamentoRegras ||
              !formaSelecionadaPermitidaVoucher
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
                            {regrasPrecoPagamento.some((regra) => regra.ativo && regra.formaPagamento === pagamento.formaPagamento)
                              ? `${formatadorMoeda.format(pagamento.valor)} de base + ${formatadorMoeda.format(calcularValorComAcrescimoPagamento(pagamento, regrasPrecoPagamento) - pagamento.valor)} de acréscimo`
                              : "Pagamento informado"}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <strong className="text-sm font-semibold text-[var(--text-strong)]">
                          {formatadorMoeda.format(
                            calcularValorComAcrescimoPagamento(pagamento, regrasPrecoPagamento)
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

        {pagamentosIncompativeisVoucher.length > 0 && voucher && (
          <div role="alert" aria-live="assertive" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            O voucher {voucher.codigo} não permite {pagamentosIncompativeisVoucher.map((pagamento) => obterDescricaoFormaPagamento(pagamento.formaPagamento)).join(", ")}. Remova esses pagamentos ou retire o voucher para continuar.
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
