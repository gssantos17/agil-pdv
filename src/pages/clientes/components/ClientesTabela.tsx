import { PencilLine } from "lucide-react";

import type { Cliente } from "../../../types";

interface ClientesTabelaProps {
  clientes: Cliente[];
  onResumo: (cliente: Cliente) => void;
  onEditar?: (cliente: Cliente) => void;
  ehAdministrador: boolean;
}

function formatarCpfCnpj(valor?: string | null) {
  if (!valor) {
    return "Sem documento";
  }

  const apenasDigitos = valor.replace(/\D/g, "");

  if (apenasDigitos.length === 11) {
    return apenasDigitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }

  if (apenasDigitos.length === 14) {
    return apenasDigitos.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  }

  return valor;
}

function formatarTelefone(valor?: string | null) {
  if (!valor) {
    return "—";
  }

  const apenasDigitos = valor.replace(/\D/g, "");

  if (apenasDigitos.length === 10) {
    return apenasDigitos.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }

  if (apenasDigitos.length === 11) {
    return apenasDigitos.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }

  return valor;
}

export function ClientesTabela({
  clientes,
  onResumo,
  onEditar,
  ehAdministrador,
}: ClientesTabelaProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-0">
        <thead>
          <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Contato</th>
            <th className="px-4 py-3 text-center font-medium">Ações</th>
          </tr>
        </thead>

        <tbody>
          {clientes.map((cliente) => (
            <tr
              key={cliente.id}
              className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70"
            >
              <td className="px-4 py-4">
                <div className="min-w-0">
                  <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                    {cliente.nome}
                  </strong>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {cliente.apelido ? (
                      <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                        {cliente.apelido}
                      </span>
                    ) : (
                      <span className="rounded-full border border-dashed border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                        Sem apelido
                      </span>
                    )}
                  </div>
                </div>
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                <div className="space-y-1">
                  <div className="font-medium text-[var(--text-strong)]">
                    {formatarTelefone(cliente.telefone)}
                  </div>
                  <div className="text-[var(--text-muted)]">
                    {formatarCpfCnpj(cliente.cpfCnpj)}
                  </div>
                </div>
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onResumo(cliente)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                  >
                    Resumo
                  </button>

                  {ehAdministrador && onEditar && (
                    <button
                      type="button"
                      onClick={() => onEditar(cliente)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    >
                      <PencilLine size={12} />
                      Editar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
