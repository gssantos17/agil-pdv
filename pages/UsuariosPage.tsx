import {
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";

export function UsuariosPage() {
  const cards = [
    {
      titulo: "Total de usuários",
      valor: "--",
      descricao: "Acesso por perfil",
      icon: Users,
    },
    {
      titulo: "Administradores",
      valor: "--",
      descricao: "Perfis críticos",
      icon: ShieldCheck,
    },
    {
      titulo: "Operadores",
      valor: "--",
      descricao: "Acesso operacional",
      icon: UserRound,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-sm font-medium text-[var(--text-muted)]">
          Administração
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
          Usuários
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Gerencie perfis, acesso e usuários do sistema.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ titulo, valor, descricao, icon: Icon }) => (
          <div
            key={titulo}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                <Icon size={18} />
              </span>
            </div>

            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
              {titulo}
            </p>

            <p className="mt-2 text-2xl font-semibold text-[var(--text-strong)]">
              {valor}
            </p>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {descricao}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
        <h2 className="text-lg font-semibold text-[var(--text-strong)]">
          Próxima etapa
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-muted)]">
          Essa tela será evoluída com listagem de usuários, filtros por perfil, cadastro,
          alteração de status e gestão de permissões conforme o contrato da API.
        </p>
      </section>
    </div>
  );
}
