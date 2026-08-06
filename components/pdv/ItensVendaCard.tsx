import {
  Minus,
  Plus,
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

              return (
                <div
                  key={item.produtoId}
                  className="grid gap-4 px-4 py-4 md:grid-cols-[minmax(0,1fr)_130px_120px_44px] md:items-center"
                >
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                      {item.nome}
                    </strong>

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
                        {item.estoqueDisponivel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-start gap-2 md:justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        onAlterarQuantidade(
                          item.produtoId,
                          item.quantidade - 1
                        )
                      }
                      aria-label={`Diminuir quantidade de ${item.nome}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-10 text-center text-sm font-semibold text-[var(--text-strong)]">
                      {item.quantidade}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        onAlterarQuantidade(
                          item.produtoId,
                          item.quantidade + 1
                        )
                      }
                      disabled={atingiuEstoque}
                      title={
                        atingiuEstoque
                          ? "Quantidade máxima disponível em estoque"
                          : "Aumentar quantidade"
                      }
                      aria-label={`Aumentar quantidade de ${item.nome}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus size={16} />
                    </button>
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