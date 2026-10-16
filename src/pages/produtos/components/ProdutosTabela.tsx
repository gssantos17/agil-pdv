import { Activity, PencilLine, Power, RotateCcw, Tag } from "lucide-react";

import type { Produto } from "../../../types";

interface ProdutosTabelaProps {
  produtos: Produto[];
  loading: boolean;
  podeGerenciar: boolean;
  onEditar?: (produto: Produto) => void;
  onAlterarStatus?: (produto: Produto) => void;
  onAtualizarEstoque?: (produto: Produto) => void;
  onDetalhes?: (produto: Produto) => void;
}

const formatarCodigo = (codigo: string | null | undefined) => codigo ?? "-";
const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
const getStatusLabel = (ativo: boolean) => (ativo ? "Ativo" : "Inativo");

export function ProdutosTabela({
  produtos,
  loading,
  podeGerenciar,
  onEditar,
  onAlterarStatus,
  onAtualizarEstoque,
  onDetalhes,
}: ProdutosTabelaProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[var(--border)] text-sm">
          <thead className="bg-[var(--surface-secondary)] text-left text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Produto</th>
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">Categoria</th>
              <th className="px-4 py-3 font-medium">Preço</th>
              <th className="px-4 py-3 font-medium">Estoque</th>
              <th className="px-4 py-3 font-medium">Status</th>
              {podeGerenciar && (
                <th className="px-4 py-3 text-center font-medium">Ações</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border)] bg-[var(--surface)]">
            {loading ? (
              <tr>
                <td colSpan={podeGerenciar ? 7 : 6} className="px-4 py-8 text-center text-[var(--text-muted)]">
                  Carregando produtos...
                </td>
              </tr>
            ) : produtos.length === 0 ? (
              <tr>
                <td colSpan={podeGerenciar ? 7 : 6} className="px-4 py-8 text-center text-[var(--text-muted)]">
                  Nenhum produto encontrado.
                </td>
              </tr>
            ) : (
              produtos.map((produto) => (
                <tr
                  key={produto.id}
                  className={[
                    "transition hover:bg-[var(--surface-secondary)]/80",
                    !produto.ativo
                      ? "border-l-2 border-l-red-300"
                      : produto.estoqueAtual <= produto.estoqueMinimo
                        ? "border-l-2 border-l-amber-300"
                        : "",
                  ].join(" ")}
                >
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-[var(--text-strong)]">{produto.nome}</span>
                      <span className="text-xs text-[var(--text-muted)]">{produto.codigoBarras ?? "Sem código de barras"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-strong)]">{formatarCodigo(produto.codigoBarras)}</td>
                  <td className="px-4 py-3 text-[var(--text-strong)]">{produto.categoriaDescricao ?? "-"}</td>
                  <td className="px-4 py-3 font-medium text-[var(--text-strong)]">
                    {formatarMoeda(produto.precoVenda)}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-strong)]">
                    {produto.estoqueAtual}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                        produto.ativo
                          ? "bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                          : "bg-slate-500/10 text-slate-700 ring-1 ring-inset ring-slate-600/20"
                      }`}
                    >
                      {getStatusLabel(produto.ativo)}
                    </span>
                  </td>
                  {podeGerenciar && (
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        {onDetalhes && (
                          <button
                            type="button"
                            title="Detalhes"
                            onClick={() => onDetalhes(produto)}
                            className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                          >
                            <Tag size={15} />
                          </button>
                        )}
                        {onEditar && (
                          <button
                            type="button"
                            title="Editar"
                            onClick={() => onEditar(produto)}
                            className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                          >
                            <PencilLine size={15} />
                          </button>
                        )}
                        {onAlterarStatus && (
                          <button
                            type="button"
                            title={produto.ativo ? "Inativar" : "Ativar"}
                            onClick={() => onAlterarStatus(produto)}
                            className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                          >
                            {produto.ativo ? <Power size={15} /> : <RotateCcw size={15} />}
                          </button>
                        )}
                        {onAtualizarEstoque && (
                          <button
                            type="button"
                            title="Estoque"
                            onClick={() => onAtualizarEstoque(produto)}
                            className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                          >
                            <Activity size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
