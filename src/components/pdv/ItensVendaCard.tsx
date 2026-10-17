import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";

import { Trash2 } from "lucide-react";

import {
  WeightInput,
} from "../../components/WeightInput";
import { converterPesoParaNumero } from "../../utils/weight";

import { calcularSubtotalItem } from "../../domain/pdv/calculators";

import type { ItemPdv } from "../../feature/pdv/store/pdv-store";

import { UnidadeMedida } from "../../types";

interface ItensVendaCardProps {
  itens: ItemPdv[];

  onAlterarQuantidade: (
    produtoId: number,
    quantidade: number
  ) => void;

  onRemoverProduto: (produtoId: number) => void;
}

export interface ItensVendaCardRef {
  removerSelecionado: () => void;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarQuantidade(
  quantidade: number,
  unidade: number
): string {
  if (unidade === UnidadeMedida.KG) {
    return quantidade.toFixed(3).replace(".", ",");
  }

  if (unidade === UnidadeMedida.G) {
    return String(Math.round(quantidade));
  }

  return Number.isInteger(quantidade)
    ? String(quantidade)
    : quantidade.toFixed(2).replace(".", ",");
}

function normalizarQuantidadeDigitada(valor: string): number {
  const normalizado = valor
    .replace(/\s+/g, "")
    .replace(",", ".")
    .trim();

  if (!normalizado) {
    return 0;
  }

  const numero = Number(normalizado);

  if (Number.isNaN(numero)) {
    return 0;
  }

  return Number(numero.toFixed(2));
}

export const ItensVendaCard = forwardRef<
  ItensVendaCardRef,
  ItensVendaCardProps
>(function ItensVendaCard(
  {
    itens,
    onAlterarQuantidade,
    onRemoverProduto,
  },
  ref
) {
  const [
    quantidadesEmEdicao,
    setQuantidadesEmEdicao,
  ] = useState<Record<number, string>>({});

  const [
    produtoSelecionadoId,
    setProdutoSelecionadoId,
  ] = useState<number | null>(null);

  useEffect(() => {
    if (itens.length === 0) {
      setProdutoSelecionadoId(null);
      return;
    }

    setProdutoSelecionadoId((selecionado) => {
      const aindaExiste = itens.some(
        (item) => item.produtoId === selecionado
      );

      return aindaExiste
        ? selecionado
        : itens[itens.length - 1].produtoId;
    });
  }, [itens]);

  useImperativeHandle(
    ref,
    () => ({
      removerSelecionado() {
        if (produtoSelecionadoId === null) {
          return;
        }

        const item = itens.find(
          (item) => item.produtoId === produtoSelecionadoId
        );

        if (item) {
          onRemoverProduto(item.produtoId);
        }
      },
    }),
    [
      itens,
      onRemoverProduto,
      produtoSelecionadoId,
    ]
  );

  function selecionarProduto(produtoId: number) {
    setProdutoSelecionadoId(produtoId);
  }

  function iniciarEdicaoQuantidade(
    produtoId: number,
    quantidade: number,
    unidade: number
  ) {
    selecionarProduto(produtoId);

    setQuantidadesEmEdicao((estado) => ({
      ...estado,
      [produtoId]: formatarQuantidade(
        quantidade,
        unidade
      ),
    }));
  }

  function atualizarTextoQuantidade(
    produtoId: number,
    valor: string
  ) {
    setQuantidadesEmEdicao((estado) => ({
      ...estado,
      [produtoId]: valor,
    }));
  }

  function limparQuantidadeEmEdicao(
    produtoId: number
  ) {
    setQuantidadesEmEdicao((estado) => {
      const novoEstado = { ...estado };

      delete novoEstado[produtoId];

      return novoEstado;
    });
  }

  function finalizarEdicaoQuantidade(
    produto: ItemPdv
  ) {
    const valor =
      quantidadesEmEdicao[produto.produtoId];

    if (!valor?.trim()) {
      limparQuantidadeEmEdicao(
        produto.produtoId
      );
      return;
    }

    const quantidade =
      produto.unidadeMedida === UnidadeMedida.KG
        ? converterPesoParaNumero(valor)
        : normalizarQuantidadeDigitada(valor);

    if (quantidade <= 0) {
      limparQuantidadeEmEdicao(
        produto.produtoId
      );
      return;
    }

    onAlterarQuantidade(
      produto.produtoId,
      quantidade
    );

    limparQuantidadeEmEdicao(
      produto.produtoId
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="hidden shrink-0 grid-cols-[minmax(0,1fr)_100px_100px_100px_40px] gap-4 border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] md:grid">
        <span>Produto</span>
        <span className="text-center">Qtd.</span>
        <span className="text-right">Unit.</span>
        <span className="text-right">Total</span>
        <span />
      </div>

      {itens.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-6 text-center">
          <div>
            <p className="text-sm font-semibold text-[var(--text-strong)]">
              Nenhum produto adicionado
            </p>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Pesquise pelo código de barras ou nome
              para começar.
            </p>
          </div>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="divide-y divide-[var(--border)]">
            {itens.map((item) => {
              const totalItem = calcularSubtotalItem(item);

              const quantidadeEmEdicao =
                quantidadesEmEdicao[
                  item.produtoId
                ];

              const selecionado =
                item.produtoId ===
                produtoSelecionadoId;

              return (
                <div
                  key={item.produtoId}
                  onClick={() =>
                    selecionarProduto(
                      item.produtoId
                    )
                  }
                  className={[
                    "grid cursor-pointer grid-cols-[minmax(88px,1fr)_112px_36px] items-center gap-2 px-3 py-3",
                    "md:grid-cols-[minmax(0,1fr)_100px_100px_100px_40px] md:gap-4 md:px-4",
                    "transition-colors hover:bg-[var(--surface-secondary)]",
                    selecionado
                      ? "bg-[var(--surface-secondary)] ring-2 ring-inset ring-[var(--border-strong)]"
                      : "",
                  ].join(" ")}
                >
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                      {item.nome}
                    </strong>
                    {item.percentualDescontoPromocional ? <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Promoção -{item.percentualDescontoPromocional}%</span> : null}
                    <div className="mt-1 flex justify-between gap-2 text-xs text-[var(--text-muted)] md:hidden">
                      <span>
                        Unit. {formatadorMoeda.format(item.precoUnitario)} {item.percentualDescontoPromocional ? <span className="ml-1 line-through">{formatadorMoeda.format(item.precoUnitarioOriginal ?? item.precoUnitario)}</span> : null}
                      </span>
                      <strong className="font-semibold text-[var(--text-strong)]">
                        Total {formatadorMoeda.format(totalItem)}
                      </strong>
                    </div>
                  </div>

                  <div
                    className="flex flex-col items-center justify-center"
                    onClick={(event) =>
                      event.stopPropagation()
                    }
                  >
                    <span className="mb-1 text-[10px] text-[var(--text-muted)] md:hidden">
                      Qtd.
                    </span>
                    {item.unidadeMedida ===
                    UnidadeMedida.KG ? (
                      <WeightInput
                        value={
                          quantidadeEmEdicao ??
                          formatarQuantidade(
                            item.quantidade,
                            item.unidadeMedida
                          )
                        }
                        onChange={(valor) =>
                          atualizarTextoQuantidade(
                            item.produtoId,
                            valor
                          )
                        }
                        onFocus={() =>
                          iniciarEdicaoQuantidade(
                            item.produtoId,
                            item.quantidade,
                            item.unidadeMedida
                          )
                        }
                        onBlur={() =>
                          finalizarEdicaoQuantidade(
                            item
                          )
                        }
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter"
                          ) {
                            event.currentTarget.blur();
                          }
                        }}
                        data-quantity-input="true"
                        aria-label={`Quantidade de ${item.nome}`}
                      />
                    ) : (
                      <input
                        type="text"
                        inputMode="decimal"
                        value={
                          quantidadeEmEdicao ??
                          formatarQuantidade(
                            item.quantidade,
                            item.unidadeMedida
                          )
                        }
                        data-quantity-input="true"
                        onFocus={() =>
                          iniciarEdicaoQuantidade(
                            item.produtoId,
                            item.quantidade,
                            item.unidadeMedida
                          )
                        }
                        onChange={(event) =>
                          atualizarTextoQuantidade(
                            item.produtoId,
                            event.target.value
                          )
                        }
                        onBlur={() =>
                          finalizarEdicaoQuantidade(
                            item
                          )
                        }
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter"
                          ) {
                            event.currentTarget.blur();
                          }
                        }}
                        aria-label={`Quantidade de ${item.nome}`}
                        className="w-20 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-center text-sm font-semibold text-[var(--text-strong)] outline-none focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
                      />
                    )}
                  </div>

                  <span className="hidden text-right text-sm text-[var(--text-muted)] md:block">
                    {formatadorMoeda.format(
                      item.precoUnitario
                    )}
                    {item.percentualDescontoPromocional ? <span className="ml-1 text-xs line-through">{formatadorMoeda.format(item.precoUnitarioOriginal ?? item.precoUnitario)}</span> : null}
                  </span>

                  <strong className="hidden text-right text-sm font-semibold text-[var(--text-strong)] md:block">
                    {formatadorMoeda.format(
                      totalItem
                    )}
                  </strong>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();

                      selecionarProduto(
                        item.produtoId
                      );

                      onRemoverProduto(
                        item.produtoId
                      );
                    }}
                    aria-label={`Remover ${item.nome} da venda`}
                    title="Remover produto"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
});
