import {
  Banknote,
  CalendarClock,
  CreditCard,
  ReceiptText,
  UserRound,
  WalletCards,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";

import {
  FormaPagamento,
  StatusVenda,
  type Venda,
} from "../../../types";

import { AcoesVendaFooter } from "./AcoesVendaFooter";

type AcaoVenda =
  | "baixar"
  | "imprimir"
  | "cancelar"
  | null;

interface DetalhesVendaModalProps {
  aberto: boolean;
  venda: Venda | null;
  onClose: () => void;

  onBaixar: () => void | Promise<void>;
  onImprimir: () => void | Promise<void>;

  exibirCancelar?: boolean;
  onCancelar?: () => void | Promise<void>;

  acaoEmAndamento?: AcaoVenda;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function obterDescricaoFormaPagamento(
  formaPagamento: FormaPagamento
): string {
  switch (formaPagamento) {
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

export function DetalhesVendaModal({
  aberto,
  venda,
  onClose,
  onBaixar,
  onImprimir,
  exibirCancelar = false,
  onCancelar,
  acaoEmAndamento = null,
}: DetalhesVendaModalProps) {
  if (!venda) {
    return null;
  }

  const cancelada =
    venda.status === StatusVenda.Cancelada;

  const quantidadeItens = venda.itens.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  const totalPago = venda.pagamentos.reduce(
    (total, pagamento) => total + pagamento.valor,
    0
  );

  return (
    <ModalBase
      aberto={aberto}
      onClose={onClose}
      bloqueado={acaoEmAndamento !== null}
      largura="lg"
      titulo={`Venda #${venda.numeroSequencial}`}
      descricao="Detalhes da operação registrada."
      icon={ReceiptText}
      footer={
        <AcoesVendaFooter
          onBaixar={onBaixar}
          onImprimir={onImprimir}
          exibirCancelar={
            exibirCancelar && !cancelada
          }
          onCancelar={onCancelar}
          acaoEmAndamento={acaoEmAndamento}
        />
      }
    >
      <div className="space-y-5">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-3">
                <span
                  className={[
                    "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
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

              <div className="mt-4 flex items-center gap-2 text-sm text-[var(--text-muted)]">
                <CalendarClock size={16} />

                {formatadorData.format(
                  new Date(venda.dataHora)
                )}
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <UserRound
                  size={16}
                  className="text-[var(--text-muted)]"
                />

                <span className="text-[var(--text-muted)]">
                  Cliente:
                </span>

                <strong className="font-semibold text-[var(--text-strong)]">
                  {venda.nomeCliente ||
                    "Consumidor não identificado"}
                </strong>
              </div>

              {venda.enderecoEntrega && (
                <div className="mt-3 text-sm">
                  <span className="text-[var(--text-muted)]">
                    Endereço de entrega:
                  </span>
                  <p className="mt-1 whitespace-pre-wrap font-medium text-[var(--text-strong)]">
                    {venda.enderecoEntrega}
                  </p>
                </div>
              )}
            </div>

            <div className="sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Total da venda
              </p>

              <strong
                className={[
                  "mt-1 block text-2xl font-semibold tracking-tight",
                  cancelada
                    ? "text-[var(--text-muted)] line-through"
                    : "text-[var(--text-strong)]",
                ].join(" ")}
              >
                {formatadorMoeda.format(venda.total)}
              </strong>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-[var(--border)]">
          <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Itens da venda
            </p>

            <span className="text-xs font-medium text-[var(--text-muted)]">
              {quantidadeItens} item
              {quantidadeItens !== 1 ? "s" : ""}
            </span>
          </header>

          <div className="divide-y divide-[var(--border)]">
            {venda.itens.map((item) => (
              <div
                key={item.id}
                className="px-4 py-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                      {item.nomeProduto}
                    </strong>

                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {item.quantidade} ×{" "}
                      {formatadorMoeda.format(
                        item.precoUnitario
                      )}
                    </p>
                    {item.percentualDescontoPromocional ? <p className="mt-1 text-xs font-semibold text-emerald-700">Promoção: -{item.percentualDescontoPromocional}% (preço normal {formatadorMoeda.format(item.precoUnitarioOriginal ?? item.precoUnitario)})</p> : null}
                  </div>

                  <strong className="shrink-0 text-sm font-semibold text-[var(--text-strong)]">
                    {formatadorMoeda.format(
                      item.subtotalItem
                    )}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-[var(--border)]">
          <header className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Pagamentos
            </p>
          </header>

          <div className="divide-y divide-[var(--border)]">
            {venda.pagamentos.map((pagamento) => {
              const Icon =
                obterIconeFormaPagamento(
                  pagamento.formaPagamento
                );

              return (
                <div
                  key={pagamento.id}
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

                      {pagamento.codigoFormaPagamento && (
                        <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                          {
                            pagamento.codigoFormaPagamento
                          }
                        </span>
                      )}
                    </div>
                  </div>

                  <strong className="shrink-0 text-sm font-semibold text-[var(--text-strong)]">
                    {formatadorMoeda.format(
                      pagamento.valor
                    )}
                  </strong>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-[var(--border)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Resumo financeiro
          </p>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">
                Subtotal
              </dt>

              <dd className="font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(
                  venda.subtotal
                )}
              </dd>
            </div>

            {(venda.acrescimo ?? 0) > 0 && <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Acréscimo por forma de pagamento</dt>
              <dd className="font-semibold text-[var(--text-strong)]">{formatadorMoeda.format(venda.acrescimo ?? 0)}</dd>
            </div>}

            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">
                {venda.voucherCodigo ? `Voucher ${venda.voucherCodigo}` : "Desconto"}
              </dt>

              <dd
                className={[
                  "font-semibold",
                  venda.desconto > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-[var(--text-muted)]",
                ].join(" ")}
              >
                {venda.desconto > 0 ? "- " : ""}
                {formatadorMoeda.format(
                  venda.desconto
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">
                Total pago
              </dt>

              <dd className="font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(totalPago)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-3">
              <dt className="font-semibold text-[var(--text-strong)]">
                Total da venda
              </dt>

              <dd className="text-base font-semibold text-[var(--text-strong)]">
                {formatadorMoeda.format(venda.total)}
              </dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <span className="block text-xs text-[var(--text-muted)]">
              Caixa
            </span>

            <strong className="mt-1 block font-semibold text-[var(--text-strong)]">
              #{venda.caixaId}
            </strong>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <span className="block text-xs text-[var(--text-muted)]">
              Operador
            </span>

            <strong className="mt-1 block font-semibold text-[var(--text-strong)]">
              Usuário #{venda.usuarioId}
            </strong>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}
