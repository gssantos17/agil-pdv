import { BadgePercent, LoaderCircle } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ModalBase } from "../../../components/ModalBase";
import { voucherService } from "../../../services/voucherService";
import { nomeFormaPagamentoVoucher } from "../../voucher/constants";
import { usePdvStore } from "../store/pdv-store";

interface AplicarDescontoModalProps { aberto: boolean; onClose: () => void; }
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function AplicarDescontoModal({ aberto, onClose }: AplicarDescontoModalProps) {
  const itens = usePdvStore((state) => state.itens);
  const voucherAtual = usePdvStore((state) => state.voucher);
  const definirVoucher = usePdvStore((state) => state.definirVoucher);
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (aberto) {
      setCodigo(voucherAtual?.codigo ?? "");
      setErro(null);
      window.setTimeout(() => ref.current?.focus(), 100);
    }
  }, [aberto, voucherAtual?.codigo]);

  async function aplicar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      const voucher = await voucherService.validar(codigo, itens.map(({ produtoId, quantidade }) => ({ produtoId, quantidade })));
      definirVoucher(voucher);
      onClose();
    } catch (e) {
      const response = (e as { response?: { data?: { mensagem?: string; erros?: string[] } } }).response?.data;
      setErro(response?.mensagem ?? response?.erros?.join(" ") ?? (e instanceof Error ? e.message : "Não foi possível validar o voucher."));
    } finally { setSalvando(false); }
  }

  return <ModalBase aberto={aberto} onClose={() => !salvando && onClose()} bloqueado={salvando} largura="md" titulo="Aplicar voucher" descricao="Informe o código para validar o desconto da categoria vinculada." icon={BadgePercent} footer={<>
    {voucherAtual && <button type="button" onClick={() => { definirVoucher(null); onClose(); }} className="mr-auto rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">Remover voucher</button>}
    <button type="button" onClick={onClose} disabled={salvando} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm">Cancelar</button>
    <button type="submit" form="form-voucher" disabled={salvando || !itens.length} className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{salvando && <LoaderCircle size={16} className="animate-spin" />}{salvando ? "Validando..." : "Validar e aplicar"}</button>
  </>}>
    <form id="form-voucher" onSubmit={aplicar} className="space-y-4">
      <div><label htmlFor="codigoVoucher" className="mb-2 block text-sm font-semibold">Código do voucher</label><input ref={ref} id="codigoVoucher" value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} maxLength={50} autoComplete="off" required className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[var(--text-strong)]" placeholder="Ex.: GAS10" /></div>
      {voucherAtual && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><p>{voucherAtual.codigo}: {voucherAtual.percentual}% em {voucherAtual.categoriaDescricao}. Desconto validado: {moeda.format(voucherAtual.valorDesconto)}.</p><p className="mt-1">Formas aceitas: {voucherAtual.formasPagamento.map(id => nomeFormaPagamentoVoucher[id] ?? id).join(", ")}.</p><p className="mt-1 text-xs">Se dividir o pagamento, todas as formas usadas devem estar nessa lista.</p></div>}
      {erro && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</div>}
    </form>
  </ModalBase>;
}
