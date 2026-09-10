import { ArrowLeft } from "lucide-react";

import { Link } from "react-router-dom";

interface PlaceholderPageProps {
  titulo: string;
  descricao: string;
}

export function PlaceholderPage({
  titulo,
  descricao,
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] transition hover:text-[var(--text-strong)]"
      >
        <ArrowLeft size={16} />
        Voltar ao início
      </Link>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-strong)]">
          {titulo}
        </h1>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          {descricao}
        </p>
      </section>
    </div>
  );
}