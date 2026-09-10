import { Search } from "lucide-react";

import { PerfilUsuario } from "../../../types";

interface UsuariosFiltrosProps {
  busca: string;
  perfilFiltro: "todos" | PerfilUsuario;
  onBuscaChange: (valor: string) => void;
  onPerfilChange: (valor: "todos" | PerfilUsuario) => void;
  onLimpar: () => void;
}

export function UsuariosFiltros({
  busca,
  perfilFiltro,
  onBuscaChange,
  onPerfilChange,
  onLimpar,
}: UsuariosFiltrosProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">Buscar usuário</span>

        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
        />

        <input
          type="search"
          value={busca}
          onChange={(event) => onBuscaChange(event.target.value)}
          placeholder="Buscar por nome, login ou perfil"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
        />
      </label>

      <select
        value={perfilFiltro}
        onChange={(event) => {
          onPerfilChange(
            event.target.value === "todos"
              ? "todos"
              : (Number(event.target.value) as PerfilUsuario)
          );
        }}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
      >
        <option value="todos">Todos os perfis</option>
        <option value={PerfilUsuario.Administrador}>Administrador</option>
        <option value={PerfilUsuario.Operador}>Operador</option>
      </select>

      <button
        type="button"
        onClick={onLimpar}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-medium text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
      >
        Limpar
      </button>
    </div>
  );
}
