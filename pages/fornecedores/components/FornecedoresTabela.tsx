import { PencilLine } from "lucide-react";

import type { Fornecedor } from "../../../types";

interface FornecedoresTabelaProps {
  fornecedores: Fornecedor[];
  onEditar: (fornecedor: Fornecedor) => void;
}

export function FornecedoresTabela({
  fornecedores,
  onEditar,
}: FornecedoresTabelaProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-0">
        <thead>
          <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
            <th className="px-4 py-3 font-medium">Fornecedor</th>
            <th className="px-4 py-3 font-medium">Contato</th>
            <th className="px-4 py-3 font-medium">Telefone</th>
            <th className="px-4 py-3 font-medium">CNPJ</th>
            <th className="px-4 py-3 text-center font-medium">Ações</th>
          </tr>
        </thead>

        <tbody>
          {fornecedores.map((fornecedor) => (
            <tr
              key={fornecedor.id}
              className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70"
            >
              <td className="px-4 py-4">
                <div className="min-w-0">
                  <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                    {fornecedor.nomeFantasia}
                  </strong>
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">
                    {fornecedor.razaoSocial}
                  </span>
                </div>
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                {fornecedor.contatoVendedor ?? "—"}
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                {fornecedor.telefone ?? "—"}
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                {fornecedor.cnpj ?? "—"}
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => onEditar(fornecedor)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-2 text-sm font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    title="Editar fornecedor"
                  >
                    <PencilLine size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
