import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { configuracaoRegrasNegocioService } from "../../services/configuracaoRegrasNegocioService";
import type { ConfiguracaoRegrasNegocio } from "../../types/configuracao-regras-negocio";

type Formulario = Omit<ConfiguracaoRegrasNegocio, "atualizadoEm">;
const padrao: Formulario = { diasVencimentoCrediario: 30, bloquearCrediarioComAtraso: false, diasAvisoVencimento: 3, alertarEstoqueMinimo: true, taxaEntregaPadrao: 0, percentualMaximoVoucher: 100 };

export function RegrasNegocioPage() {
  const [form, setForm] = useState<Formulario>(padrao);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    void configuracaoRegrasNegocioService.obter().then(({ atualizadoEm: _atualizadoEm, ...dados }) => setForm(dados))
      .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Não foi possível carregar as regras."))
      .finally(() => setCarregando(false));
  }, []);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSalvando(true);
    try {
      const { atualizadoEm: _atualizadoEm, ...dados } = await configuracaoRegrasNegocioService.atualizar(form);
      setForm(dados);
      toast.success("Regras de negócio salvas.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar as regras.");
    } finally { setSalvando(false); }
  }

  const campoNumero = (rotulo: string, chave: keyof Formulario, min: number, max: number, passo = 1) => (
    <label className="block text-sm font-medium text-[var(--text-strong)]">{rotulo}
      <input type="number" min={min} max={max} step={passo} value={form[chave] as number} disabled={carregando}
        onChange={(event) => setForm((atual) => ({ ...atual, [chave]: Number(event.target.value) }))}
        className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5" />
    </label>
  );

  const campoBooleano = (rotulo: string, descricao: string, chave: keyof Formulario) => (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--border)] p-4">
      <input type="checkbox" checked={form[chave] as boolean} disabled={carregando}
        onChange={(event) => setForm((atual) => ({ ...atual, [chave]: event.target.checked }))} className="mt-1" />
      <span><span className="block text-sm font-semibold">{rotulo}</span><span className="mt-1 block text-sm text-[var(--text-muted)]">{descricao}</span></span>
    </label>
  );

  return <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
    <header><h1 className="text-2xl font-bold text-[var(--text-strong)]">Regras de negócio</h1><p className="mt-1 text-sm text-[var(--text-muted)]">Parâmetros operacionais aplicados nos fluxos de venda, crediário e voucher.</p></header>
    <form onSubmit={(event) => void salvar(event)} className="space-y-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <section className="space-y-4"><h2 className="font-semibold">Crediário</h2><div className="grid gap-4 sm:grid-cols-2">{campoNumero("Prazo padrão para vencimento (dias)", "diasVencimentoCrediario", 1, 365)}{campoNumero("Avisar contas a vencer nos próximos (dias)", "diasAvisoVencimento", 0, 90)}{campoBooleano("Bloquear novas compras no crediário com atraso", "Impede usar o crediário quando o cliente possui conta vencida em aberto.", "bloquearCrediarioComAtraso")}</div></section>
      <section className="space-y-4 border-t border-[var(--border)] pt-5"><h2 className="font-semibold">Vendas e descontos</h2><div className="grid gap-4 sm:grid-cols-2">{campoNumero("Taxa padrão de entrega (R$)", "taxaEntregaPadrao", 0, 100000, 0.01)}{campoNumero("Percentual máximo de desconto em voucher", "percentualMaximoVoucher", 0.01, 100, 0.01)}</div><p className="text-xs text-[var(--text-muted)]">A taxa de entrega será aplicada quando a venda for marcada como entrega. Vouchers acima do limite não poderão ser cadastrados ou editados.</p></section>
      <section className="space-y-4 border-t border-[var(--border)] pt-5"><h2 className="font-semibold">Estoque</h2>{campoBooleano("Alertar produtos no estoque mínimo", "Usa o limite mínimo cadastrado em cada produto para indicar necessidade de reposição.", "alertarEstoqueMinimo")}</section>
      <div className="flex justify-end border-t border-[var(--border)] pt-5"><button disabled={carregando || salvando} className="rounded-lg bg-slate-700 px-5 py-2.5 font-semibold text-white disabled:opacity-50">{salvando ? "Salvando..." : "Salvar regras"}</button></div>
    </form>
  </main>;
}
