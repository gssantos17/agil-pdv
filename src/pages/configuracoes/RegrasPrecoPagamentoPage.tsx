import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { regraPrecoPagamentoService } from "../../services/regraPrecoPagamentoService";
import type { RegraPrecoPagamento } from "../../types";
import { formasPagamentoComAjuste, nomeFormaPagamentoRegra } from "../../feature/regra-preco-pagamento/constants";

export function RegrasPrecoPagamentoPage() {
  const [regras, setRegras] = useState<RegraPrecoPagamento[]>([]);
  const [formaPagamento, setFormaPagamento] = useState<number>(formasPagamentoComAjuste[4].id);
  const [percentual, setPercentual] = useState("10");
  const [editando, setEditando] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setRegras(await regraPrecoPagamentoService.listar());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível carregar as regras.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { void carregar(); }, [carregar]);

  const formasDisponiveis = useMemo(() => formasPagamentoComAjuste.filter((forma) => {
    const existente = regras.find((regra) => regra.formaPagamento === forma.id);
    return !existente || existente.id === editando;
  }), [regras, editando]);

  function editar(regra: RegraPrecoPagamento) {
    setEditando(regra.id);
    setFormaPagamento(regra.formaPagamento);
    setPercentual(String(regra.percentualAcrescimo));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpar() {
    setEditando(null);
    setFormaPagamento(formasPagamentoComAjuste[4].id);
    setPercentual("10");
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valor = Number(percentual.replace(",", "."));
    if (!Number.isFinite(valor) || valor <= 0 || valor > 100) {
      toast.error("Informe um percentual maior que 0 e até 100.");
      return;
    }

    setSalvando(true);
    try {
      if (editando !== null) {
        const atual = regras.find((regra) => regra.id === editando);
        await regraPrecoPagamentoService.atualizar(editando, {
          formaPagamento: formaPagamento as RegraPrecoPagamento["formaPagamento"],
          percentualAcrescimo: valor,
          ativo: atual?.ativo ?? true,
        });
      } else {
        await regraPrecoPagamentoService.criar({
          formaPagamento: formaPagamento as RegraPrecoPagamento["formaPagamento"],
          percentualAcrescimo: valor,
        });
      }
      toast.success(editando !== null ? "Regra atualizada." : "Regra cadastrada.");
      limpar();
      await carregar();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar a regra.");
    } finally {
      setSalvando(false);
    }
  }

  async function alternarAtivo(regra: RegraPrecoPagamento) {
    try {
      await regraPrecoPagamentoService.atualizar(regra.id, {
        formaPagamento: regra.formaPagamento,
        percentualAcrescimo: regra.percentualAcrescimo,
        ativo: !regra.ativo,
      });
      toast.success(regra.ativo ? "Regra desativada." : "Regra ativada.");
      await carregar();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível alterar o status.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-[var(--text-strong)]">Acréscimos por pagamento</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Configure o percentual aplicado somente à parcela paga em cada forma selecionada. Sem regra ativa, o valor permanece igual.</p>
      </header>

      <form onSubmit={salvar} className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
        <label className="text-sm font-medium">Forma de pagamento
          <select value={formaPagamento} onChange={(event) => setFormaPagamento(Number(event.target.value))} className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
            {formasDisponiveis.map((forma) => <option key={forma.id} value={forma.id}>{forma.nome}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Acréscimo percentual
          <div className="mt-1 flex rounded-lg border border-[var(--border)]"><input value={percentual} onChange={(event) => setPercentual(event.target.value)} inputMode="decimal" type="number" min="0.01" max="100" step="0.01" required className="w-full rounded-l-lg bg-[var(--surface)] px-3 py-2.5" /><span className="px-3 py-2.5 text-[var(--text-muted)]">%</span></div>
        </label>
        <button disabled={salvando || formasDisponiveis.length === 0} className="rounded-lg bg-slate-700 px-4 py-2.5 font-semibold text-white disabled:opacity-50">{salvando ? "Salvando..." : editando ? "Salvar" : "Cadastrar"}</button>
        {editando !== null && <button type="button" onClick={limpar} className="rounded-lg border border-[var(--border)] px-4 py-2.5 font-semibold">Cancelar</button>}
        {formasDisponiveis.length === 0 && editando === null && <p className="text-sm text-[var(--text-muted)] sm:col-span-4">Já existe uma regra para cada forma de pagamento disponível.</p>}
      </form>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--surface-secondary)] text-[var(--text-muted)]"><tr>{["Forma de pagamento", "Acréscimo", "Status", "Ações"].map((title) => <th key={title} className="px-4 py-3 font-semibold">{title}</th>)}</tr></thead>
          <tbody>
            {carregando ? <tr><td colSpan={4} className="px-4 py-8 text-center">Carregando regras...</td></tr> : regras.length === 0 ? <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--text-muted)]">Nenhuma regra configurada. As vendas continuarão sem acréscimo.</td></tr> : regras.map((regra) => (
              <tr key={regra.id} className="border-t border-[var(--border)]">
                <td className="px-4 py-3 font-medium">{nomeFormaPagamentoRegra[regra.formaPagamento] ?? regra.formaPagamento}</td>
                <td className="px-4 py-3">{regra.percentualAcrescimo}%</td>
                <td className="px-4 py-3">{regra.ativo ? "Ativa" : "Inativa"}</td>
                <td className="flex gap-3 px-4 py-3"><button onClick={() => editar(regra)} className="font-semibold text-blue-700">Editar</button><button onClick={() => void alternarAtivo(regra)} className="font-semibold text-[var(--text-muted)]">{regra.ativo ? "Desativar" : "Ativar"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
