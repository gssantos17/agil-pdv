import {
  ShoppingCart,
  Trash2,
} from "lucide-react";

import type { ItemPdv } from "../../feature/pdv/store/pdv-store";

interface ItensVendaCardProps {
  itens: ItemPdv[];

  onAlterarQuantidade: (
    produtoId: number,
    quantidade: number
  ) => void;

  onRemoverProduto: (produtoId: number) => void;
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

function formatarQuantidadeParaInput(
  quantidade: number,
  unidade: number
): string {
  if (unidade === 1) {
    return quantidade.toFixed(3).replace(".", ",");
  }

  if (unidade === 2) {
    return String(Math.round(quantidade));
  }

  return Number.isInteger(quantidade)
    ? String(quantidade)
    : quantidade.toFixed(2).replace(".", ",");
}

function normalizarQuantidadeDigitada(
  valor: string,
  unidade: number
): number {
  const valorNormalizado = valor
    .replace(/\s+/g, "")
    .replace(",", ".")
    .trim();

  if (!valorNormalizado) {
    return 0;
  }

  const numero = Number(valorNormalizado);

  if (Number.isNaN(numero)) {
    return 0;
  }

  if (unidade === 1) {
    const jaTemDecimal =
      valorNormalizado.includes(".");

    if (jaTemDecimal) {
      return Number(numero.toFixed(3));
    }

    return Number((numero / 1000).toFixed(3));
  }

  return Number(numero.toFixed(2));
}

function obterPassoQuantidade(unidade: number): number {
  return unidade === 1 ? 0.001 : 1;
}

export function ItensVendaCard({
  itens,
  onAlterarQuantidade,
  onRemoverProduto,
}: ItensVendaCardProps) {
  const quantidadeTotalItens = itens.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  return (
    <section className="min-h-[420px] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
            <ShoppingCart size={20} />
          </div>

          <div>
            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Itens da venda
            </h2>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {itens.length === 0
                ? "Nenhum produto adicionado."
                : `${itens.length} produto${
                    itens.length === 1 ? "" : "s"
                  } diferente${
                    itens.length === 1 ? "" : "s"
                  }.`}
            </p>
          </div>
        </div>

        {itens.length > 0 && (
          <span className="rounded-full bg-[var(--surface-secondary)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
            {quantidadeTotalItens} unidade
            {quantidadeTotalItens === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {itens.length === 0 ? (
        <div className="flex min-h-72 items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-secondary)]/40 p-6 text-center">
          <div>
            <ShoppingCart
              size={28}
              className="mx-auto text-[var(--text-muted)]"
            />

            <p className="mt-3 text-sm font-semibold text-[var(--text-strong)]">
              Nenhum produto adicionado
            </p>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Pesquise pelo código de barras ou nome para
              começar.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--border)]">
          <div className="hidden grid-cols-[minmax(0,1fr)_130px_120px_44px] gap-4 border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] md:grid">
            <span>Produto</span>

            <span className="text-center">
              Quantidade
            </span>

            <span className="text-right">
              Total
            </span>

            <span />
          </div>

          <div className="divide-y divide-[var(--border)]">
            {itens.map((item) => {
              const totalItem =
                item.precoUnitario * item.quantidade;

              const atingiuEstoque =
                item.quantidade >=
                item.estoqueDisponivel;

              const estoqueCritico =
                item.estoqueDisponivel <= 5;

              const unidade =
                formatarUnidadeMedida(
                  item.unidadeMedida
                );

              const passoQuantidade =
                obterPassoQuantidade(
                  item.unidadeMedida
                );

              return (
                <div
                  key={item.produtoId}
                  className={[
                    "grid gap-4 px-4 py-4 md:grid-cols-[minmax(0,1fr)_150px_120px_44px] md:items-center",
                    atingiuEstoque
                      ? "bg-amber-50/50 dark:bg-amber-950/10"
                      : "",
                  ].join(" ")}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                        {item.nome}
                      </strong>

                      <span
                        className={[
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                          estoqueCritico
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
                            : "bg-[var(--surface-secondary)] text-[var(--text-muted)]",
                        ].join(" ")}
                      >
                        {estoqueCritico
                          ? "Estoque baixo"
                          : "Disponível"}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                      <span>
                        {item.codigoBarras ??
                          "Sem código de barras"}
                      </span>

                      <span>
                        Unitário:{" "}
                        {formatadorMoeda.format(
                          item.precoUnitario
                        )}
                      </span>

                      <span>
                        Estoque:{" "}
                        {item.estoqueDisponivel} {unidade}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-start md:justify-center">
                    <input
                      type="text"
                      inputMode="decimal"
                      min={0}
                      step={passoQuantidade}
                      value={formatarQuantidadeParaInput(
                        item.quantidade,
                        item.unidadeMedida
                      )}
                      data-quantity-input="true"
                      onChange={(event) => {
                        const valorDigitado =
                          normalizarQuantidadeDigitada(
                            event.target.value,
                            item.unidadeMedida
                          );

                        onAlterarQuantidade(
                          item.produtoId,
                          valorDigitado
                        );
                      }}
                      aria-label={`Quantidade de ${item.nome}`}
                      title={`Quantidade de ${item.nome}`}
                      className="w-28 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-center text-sm font-semibold text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
                    />
                  </div>

                  <strong className="text-left text-sm font-semibold text-[var(--text-strong)] md:text-right">
                    {formatadorMoeda.format(totalItem)}
                  </strong>

                  <button
                    type="button"
                    onClick={() =>
                      onRemoverProduto(item.produtoId)
                    }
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
}