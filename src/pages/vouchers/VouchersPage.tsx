import { useVouchers } from "../../feature/voucher/hooks/useVouchers";
import { VoucherForm } from "../../feature/voucher/components/VoucherForm";
import { VoucherTable } from "../../feature/voucher/components/VoucherTable";

export function VouchersPage() {
  const {
    vouchers,
    categorias,
    formulario,
    setFormulario,
    voucherEditando,
    salvando,
    carregando,
    editar,
    limparFormulario,
    salvar,
  } = useVouchers();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-[var(--text-strong)]">Vouchers</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Crie cupons percentuais para uma categoria específica ou para todas, com validade, limite de usos e formas de pagamento.
        </p>
      </header>

      <VoucherForm
        formulario={formulario}
        categorias={categorias}
        editando={voucherEditando !== null}
        salvando={salvando}
        onChange={setFormulario}
        onSubmit={salvar}
        onCancel={limparFormulario}
      />

      <VoucherTable vouchers={vouchers} carregando={carregando} onEdit={editar} />
    </div>
  );
}
