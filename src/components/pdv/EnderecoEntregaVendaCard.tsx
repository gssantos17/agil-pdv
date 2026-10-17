import { MapPinned } from "lucide-react";

interface EnderecoEntregaVendaCardProps {
  endereco: string;
  onChange: (endereco: string) => void;
}

export function EnderecoEntregaVendaCard({
  endereco,
  onChange,
}: EnderecoEntregaVendaCardProps) {
  return (
    <section className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
      <label
        htmlFor="enderecoEntregaVenda"
        className="flex items-center gap-2 text-sm font-semibold text-[var(--text-strong)]"
      >
        <MapPinned size={17} className="text-[var(--text-muted)]" />
        Endereço de entrega <span className="font-normal text-[var(--text-muted)]">(opcional)</span>
      </label>

      <textarea
        id="enderecoEntregaVenda"
        name="enderecoEntregaVenda"
        value={endereco}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ex.: Rua 2, Soledade, Aracaju"
        maxLength={1000}
        rows={2}
        className="mt-2 w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
      />

      <p className="mt-1 text-xs text-[var(--text-muted)]">
        Se preenchido, a venda será identificada como entrega e o endereço sairá no comprovante. Em branco, será considerada retirada.
      </p>
    </section>
  );
}
