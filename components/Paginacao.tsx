import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react";

interface PaginacaoProps {
  paginaAtual: number;
  totalItens: number;
  itensPorPagina: number;
  onChange: (pagina: number) => void;
}

type ItemPaginacao =
  | number
  | "ellipsis-start"
  | "ellipsis-end";

function gerarPaginas(
  paginaAtual: number,
  totalPaginas: number
): ItemPaginacao[] {
  if (totalPaginas <= 7) {
    return Array.from(
      { length: totalPaginas },
      (_, indice) => indice + 1
    );
  }

  if (paginaAtual <= 4) {
    return [
      1,
      2,
      3,
      4,
      5,
      "ellipsis-end",
      totalPaginas,
    ];
  }

  if (paginaAtual >= totalPaginas - 3) {
    return [
      1,
      "ellipsis-start",
      totalPaginas - 4,
      totalPaginas - 3,
      totalPaginas - 2,
      totalPaginas - 1,
      totalPaginas,
    ];
  }

  return [
    1,
    "ellipsis-start",
    paginaAtual - 1,
    paginaAtual,
    paginaAtual + 1,
    "ellipsis-end",
    totalPaginas,
  ];
}

export function Paginacao({
  paginaAtual,
  totalItens,
  itensPorPagina,
  onChange,
}: PaginacaoProps) {
  const totalPaginas = Math.ceil(
    totalItens / itensPorPagina
  );

  if (totalPaginas <= 1) {
    return null;
  }

  const inicio =
    (paginaAtual - 1) * itensPorPagina + 1;

  const fim = Math.min(
    paginaAtual * itensPorPagina,
    totalItens
  );

  const paginas = gerarPaginas(
    paginaAtual,
    totalPaginas
  );

  function alterarPagina(pagina: number) {
    if (
      pagina < 1 ||
      pagina > totalPaginas ||
      pagina === paginaAtual
    ) {
      return;
    }

    onChange(pagina);
  }

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-col gap-4 border-t border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-[var(--text-muted)]">
        Exibindo{" "}
        <strong className="font-semibold text-[var(--text-strong)]">
          {inicio}
        </strong>
        {" – "}
        <strong className="font-semibold text-[var(--text-strong)]">
          {fim}
        </strong>
        {" de "}
        <strong className="font-semibold text-[var(--text-strong)]">
          {totalItens}
        </strong>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() =>
            alterarPagina(paginaAtual - 1)
          }
          disabled={paginaAtual === 1}
          aria-label="Página anterior"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={17} />
        </button>

        {paginas.map((item) => {
          if (typeof item !== "number") {
            return (
              <span
                key={item}
                className="flex h-9 w-9 items-center justify-center text-[var(--text-muted)]"
              >
                <MoreHorizontal size={16} />
              </span>
            );
          }

          const selecionada =
            item === paginaAtual;

          return (
            <button
              key={item}
              type="button"
              onClick={() => alterarPagina(item)}
              aria-current={
                selecionada
                  ? "page"
                  : undefined
              }
              className={[
                "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold transition",
                selecionada
                  ? "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900"
                  : "border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]",
              ].join(" ")}
            >
              {item}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() =>
            alterarPagina(paginaAtual + 1)
          }
          disabled={
            paginaAtual === totalPaginas
          }
          aria-label="Próxima página"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </nav>
  );
}