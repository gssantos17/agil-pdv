import { ModalBase } from "../../../components/ModalBase";
import { Paginacao } from "../../../components/Paginacao";
import { useEffect, useState } from "react";
import { useClienteStore } from "../store/cliente-store";
import type { MovimentacaoSaldoCliente, Cliente } from "../../../types";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

interface MovimentacoesClienteModalProps {
  aberto: boolean;
  cliente: Cliente | null;
  onClose: () => void;
}

export function MovimentacoesClienteModal({ aberto, cliente, onClose }: MovimentacoesClienteModalProps) {
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina] = useState(10);
  const [tipoFiltro, setTipoFiltro] = useState<number | null>(null);
  const [dataInicio, setDataInicio] = useState<string | null>(null);
  const [dataFim, setDataFim] = useState<string | null>(null);

  const movimentacoes = useClienteStore((s) => s.movimentacoes);
  const loadingMovimentacoes = useClienteStore((s) => s.loadingMovimentacoes);
  const totalRegistros = useClienteStore((s) => s.totalRegistros);

  useEffect(() => {
    if (!aberto || !cliente) return;

    void useClienteStore.getState().buscarMovimentacoes(cliente.id, paginaAtual, itensPorPagina, {
      tipo: tipoFiltro ?? undefined,
      dataInicio: dataInicio ?? undefined,
      dataFim: dataFim ?? undefined,
    });
  }, [aberto, cliente, paginaAtual, itensPorPagina, tipoFiltro, dataInicio, dataFim]);

  if (!cliente) return null;

  return (
    <ModalBase aberto={aberto} onClose={onClose} titulo={"Movimentações"} descricao={`Histórico de movimentações de ${cliente.nome}`} largura="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select value={tipoFiltro ?? ""} onChange={(e) => setTipoFiltro(e.target.value ? Number(e.target.value) : null)} className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm">
            <option value="">Todos os tipos</option>
            <option value="1">Débito</option>
            <option value="2">Crédito</option>
          </select>

          <input type="date" value={dataInicio ?? ""} onChange={(e) => setDataInicio(e.target.value || null)} className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm" />

          <input type="date" value={dataFim ?? ""} onChange={(e) => setDataFim(e.target.value || null)} className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm" />
        </div>
        <div className="overflow-hidden rounded-lg border border-[var(--border)]">
          {loadingMovimentacoes ? (
            <div className="p-6 text-center text-sm text-[var(--text-muted)]">Carregando...</div>
          ) : movimentacoes.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--text-muted)]">Nenhuma movimentação encontrada.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    <th className="px-4 py-2">Data</th>
                    <th className="px-4 py-2">Tipo</th>
                    <th className="px-4 py-2">Valor</th>
                    <th className="px-4 py-2">Saldo anterior</th>
                    <th className="px-4 py-2">Saldo posterior</th>
                    <th className="px-4 py-2">Observação</th>
                  </tr>
                </thead>

                <tbody>
                  {movimentacoes.map((m: MovimentacaoSaldoCliente) => (
                    <tr key={m.id} className="border-t border-[var(--border)]">
                      <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{new Date(m.dataHora).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm">{m.tipo === 1 ? "Débito" : "Crédito"}</td>
                      <td className="px-4 py-3 text-sm">{formatadorMoeda.format(m.valor)}</td>
                      <td className="px-4 py-3 text-sm">{formatadorMoeda.format(m.saldoAnterior)}</td>
                      <td className="px-4 py-3 text-sm">{formatadorMoeda.format(m.saldoPosterior)}</td>
                      <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{m.observacao ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div />
          <div className="flex items-center gap-3">
            <Paginacao
              paginaAtual={paginaAtual}
              totalItens={totalRegistros}
              itensPorPagina={itensPorPagina}
              onChange={(p) => setPaginaAtual(p)}
            />

            <button onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface)]">Fechar</button>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}
