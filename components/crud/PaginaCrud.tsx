import type {
  LucideIcon,
} from "lucide-react";

import type {
  ReactNode,
} from "react";

import { Paginacao } from "../Paginacao";

type SummaryTone =
  | "default"
  | "emerald"
  | "amber"
  | "sky"
  | "red";

export interface CrudSummaryCard {
  label: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  tone?: SummaryTone;
}

interface CrudPageProps {
  title: string;
  description: string;
  primaryAction?: ReactNode;
  summaryCards?: CrudSummaryCard[];
  filters?: ReactNode;
  loading?: boolean;
  emptyState?: ReactNode;
  children: ReactNode;
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (pagina: number) => void;
}

function obterClasseDoResumo(tone: SummaryTone = "default") {
  const classes: Record<SummaryTone, string> = {
    default: "text-[var(--text-muted)]",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    sky: "text-sky-400",
    red: "text-red-400",
  };

  return classes[tone];
}

export function CrudPage({
  title,
  description,
  primaryAction,
  summaryCards = [],
  filters,
  loading = false,
  emptyState,
  children,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
}: CrudPageProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Cadastro
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
            {title}
          </h1>

          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {description}
          </p>
        </div>

        {primaryAction && primaryAction}
      </header>

      {summaryCards.length > 0 && (
        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] transition hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[var(--text-muted)]">
                    {card.label}
                  </p>

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-secondary)]">
                    <Icon
                      size={18}
                      className={obterClasseDoResumo(card.tone)}
                    />
                  </div>
                </div>

                <strong className="mt-4 block text-2xl font-semibold tracking-tight text-[var(--text-strong)]">
                  {card.value}
                </strong>

                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {card.hint}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {filters && (
        <section className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
              Filtros
            </span>
          </div>
          {filters}
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 py-12 text-sm text-[var(--text-muted)]">
            <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-transparent" />
            Carregando...
          </div>
        ) : ReactNodeToArray(children).length === 0 && emptyState ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-6 py-12 text-center">
            {emptyState}
          </div>
        ) : (
          <>
            {children}

            {totalItems > 0 && (
              <Paginacao
                paginaAtual={currentPage}
                totalItens={totalItems}
                itensPorPagina={itemsPerPage}
                onChange={onPageChange}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}

function ReactNodeToArray(children: ReactNode): ReactNode[] {
  if (children == null) {
    return [];
  }

  if (Array.isArray(children)) {
    return children.filter(Boolean);
  }

  return [children];
}
