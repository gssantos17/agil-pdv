import { PencilLine } from "lucide-react";

import type { Voucher } from "../../../types";
import { nomeFormaPagamentoVoucher } from "../constants";

interface VoucherTableProps {
  vouchers: Voucher[];
  carregando: boolean;
  onEdit: (voucher: Voucher) => void;
}

export function VoucherTable({ vouchers, carregando, onEdit }: VoucherTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-[var(--surface-secondary)] text-[var(--text-muted)]">
          <tr>
            {["Código", "Categoria", "Desconto", "Usos", "Pagamentos", "Validade", "Status", "Ações"].map((titulo) => (
              <th key={titulo} className="px-4 py-3 font-semibold">{titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {vouchers.map((voucher) => (
            <tr key={voucher.id} className="border-t border-[var(--border)]">
              <td className="px-4 py-3 font-semibold">{voucher.codigo}</td>
              <td className="px-4 py-3">{voucher.categoriaDescricao}</td>
              <td className="px-4 py-3">{voucher.percentual}%</td>
              <td className="px-4 py-3">{voucher.quantidadeUsos} / {voucher.limiteUsos ?? "∞"}</td>
              <td className="px-4 py-3">{voucher.formasPagamento.map((forma) => nomeFormaPagamentoVoucher[forma] ?? forma).join(", ")}</td>
              <td className="px-4 py-3">
                {voucher.validoDe ? new Date(voucher.validoDe).toLocaleDateString("pt-BR") : "—"}
                {" – "}
                {voucher.validoAte ? new Date(voucher.validoAte).toLocaleDateString("pt-BR") : "—"}
              </td>
              <td className="px-4 py-3">{voucher.ativo ? "Ativo" : "Inativo"}</td>
              <td className="px-4 py-3">
                <button type="button" onClick={() => onEdit(voucher)} className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-2.5 py-2 font-medium hover:bg-[var(--surface-secondary)]" title="Editar voucher">
                  <PencilLine size={15} /> Editar
                </button>
              </td>
            </tr>
          ))}
          {!vouchers.length && (
            <tr><td colSpan={8} className="px-4 py-8 text-center text-[var(--text-muted)]">{carregando ? "Carregando vouchers..." : "Nenhum voucher cadastrado."}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
