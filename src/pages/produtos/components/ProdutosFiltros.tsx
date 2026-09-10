import { Search } from "lucide-react";

interface CategoriaOpcao {
  id: string | number;
  descricao: string;
}

interface ProdutosFiltrosProps {
  busca: string;
  categoriaId: string;
  statusFiltro: "todos" | "ativos" | "inativos";
  categorias: CategoriaOpcao[];
  onBuscaChange: (valor: string) => void;
  onCategoriaChange: (valor: string) => void;
  onStatusChange: (valor: "todos" | "ativos" | "inativos") => void;
  onLimpar: () => void;
}

export function ProdutosFiltros({
  busca,
  categoriaId,
  statusFiltro,
  categorias,
  onBuscaChange,
  onCategoriaChange,
  onStatusChange,
  onLimpar,
}: ProdutosFiltrosProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">Buscar produto</span>

        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
        />

        <input
          type="search"
          value={busca}
          onChange={(event) => onBuscaChange(event.target.value)}
          placeholder="Buscar por nome ou código de barras"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
        />
      </label>

      <select
        value={categoriaId}
        onChange={(event) => onCategoriaChange(event.target.value)}
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
      >
        {categorias.map((categoria) => (
          <option key={String(categoria.id)} value={String(categoria.id)}>
            {categoria.descricao}
          </option>
        ))}
      </select>

      <select
        value={statusFiltro}
        onChange={(event) =>
          onStatusChange(event.target.value as "todos" | "ativos" | "inativos")
        }
        className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
      >
        <option value="todos">Todos</option>
        <option value="ativos">Ativos</option>
        <option value="inativos">Inativos</option>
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
