import { PencilLine } from "lucide-react";

import { StatusPill } from "../../../components/PilhaStatus";

import { PerfilUsuario, type Usuario } from "../../../types";

interface UsuariosTabelaProps {
  usuarios: Usuario[];
  onEditar: (usuario: Usuario) => void;
  onToggleStatus: (usuario: Usuario) => void;
}

function formatarPerfil(perfil: PerfilUsuario): string {
  return perfil === PerfilUsuario.Administrador
    ? "Administrador"
    : "Operador";
}

function formatarData(dataIso?: string) {
  if (!dataIso) {
    return "—";
  }

  const data = new Date(dataIso);

  if (Number.isNaN(data.getTime())) {
    return "—";
  }

  return data.toLocaleDateString("pt-BR");
}

export function UsuariosTabela({
  usuarios,
  onEditar,
  onToggleStatus,
}: UsuariosTabelaProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-0">
        <thead>
          <tr className="bg-[var(--surface-secondary)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
            <th className="px-4 py-3 font-medium">Usuário</th>
            <th className="px-4 py-3 font-medium">Login</th>
            <th className="px-4 py-3 font-medium">Perfil</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Criado em</th>
            <th className="px-4 py-3 text-center font-medium">Ações</th>
          </tr>
        </thead>

        <tbody>
          {usuarios.map((usuario) => (
            <tr
              key={usuario.id}
              className="border-t border-[var(--border)] align-middle transition hover:bg-[var(--surface-secondary)]/70"
            >
              <td className="px-4 py-4">
                <div className="min-w-0">
                  <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                    {usuario.nome}
                  </strong>
                </div>
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                {usuario.login}
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                <span
                  className={[
                    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                    usuario.perfil === PerfilUsuario.Administrador
                      ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300"
                      : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
                  ].join(" ")}
                >
                  {formatarPerfil(usuario.perfil)}
                </span>
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                <StatusPill
                  ativo={usuario.ativo}
                  ativoLabel="Ativo"
                  inativoLabel="Inativo"
                  onClick={() => onToggleStatus(usuario)}
                />
              </td>

              <td className="px-4 py-4 text-sm text-[var(--text)]">
                {formatarData(usuario.criadoEm)}
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditar(usuario)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-2 text-sm font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    title="Editar usuário"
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
