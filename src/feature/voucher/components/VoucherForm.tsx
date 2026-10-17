import type { FormEvent } from "react";

import type { Categoria } from "../../../types";
import type { VoucherFormValues } from "../hooks/useVouchers";
import { formasPagamentoVoucher } from "../constants";

interface VoucherFormProps {
  formulario: VoucherFormValues;
  categorias: Categoria[];
  editando: boolean;
  salvando: boolean;
  onChange: (formulario: VoucherFormValues) => void;
  onSubmit: (evento: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export function VoucherForm({
  formulario,
  categorias,
  editando,
  salvando,
  onChange,
  onSubmit,
  onCancel,
}: VoucherFormProps) {
  function alternarFormaPagamento(id: number, selecionada: boolean) {
    const formas = selecionada
      ? [...formulario.formasPagamento, id]
      : formulario.formasPagamento.filter((forma) => forma !== id);
    onChange({ ...formulario, formasPagamento: formas });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-sm font-medium">
        Código
        <input required maxLength={50} value={formulario.codigo} onChange={(evento) => onChange({ ...formulario, codigo: evento.target.value.toUpperCase() })} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2" placeholder="GAS10" />
      </label>

      <label className="text-sm font-medium">
        Categoria
        <select value={formulario.categoriaId ?? ""} onChange={(evento) => onChange({ ...formulario, categoriaId: evento.target.value ? Number(evento.target.value) : null })} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
          <option value="">Todas as categorias</option>
          {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.descricao}</option>)}
        </select>
      </label>

      <label className="text-sm font-medium">
        Desconto (%)
        <input type="number" min="0.01" max="100" step="0.01" required value={formulario.percentual} onChange={(evento) => onChange({ ...formulario, percentual: Number(evento.target.value) })} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2" />
      </label>

      <label className="text-sm font-medium">
        Início da validade
        <input type="datetime-local" value={formulario.validoDe} onChange={(evento) => onChange({ ...formulario, validoDe: evento.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2" />
      </label>

      <label className="text-sm font-medium">
        Fim da validade
        <input type="datetime-local" value={formulario.validoAte} onChange={(evento) => onChange({ ...formulario, validoAte: evento.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2" />
      </label>

      <label className="text-sm font-medium">
        Máximo de usos
        <input type="number" min="1" step="1" value={formulario.limiteUsos} onChange={(evento) => onChange({ ...formulario, limiteUsos: evento.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2" placeholder="Ilimitado" />
        <span className="mt-1 block text-xs text-[var(--text-muted)]">Total de resgates do código; vazio significa sem limite.</span>
      </label>

      <fieldset className="rounded-lg border border-[var(--border)] p-3 sm:col-span-2 lg:col-span-3">
        <legend className="px-1 text-sm font-semibold">Formas de pagamento aceitas</legend>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {formasPagamentoVoucher.map((forma) => (
            <label key={forma.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={formulario.formasPagamento.includes(forma.id)} onChange={(evento) => alternarFormaPagamento(forma.id, evento.target.checked)} />
              {forma.nome}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">Selecione ao menos uma. Em pagamento dividido, todas as formas usadas precisam estar selecionadas.</p>
      </fieldset>

      {editando && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={formulario.ativo} onChange={(evento) => onChange({ ...formulario, ativo: evento.target.checked })} />
          Voucher ativo
        </label>
      )}

      <div className="flex items-end gap-2 lg:col-span-3">
        <button disabled={salvando} className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar voucher"}
        </button>
        {editando && <button type="button" onClick={onCancel} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm">Cancelar</button>}
      </div>
    </form>
  );
}
