
import {
  Home,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  X,
} from "lucide-react";

import { useState } from "react";

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuthStore } from "../feature/auth/store/auth-store";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";
import { usePdvStore } from "../feature/pdv/store/pdv-store";

import { PerfilUsuario } from "../types";

const menuItems = [
  {
    label: "Início",
    path: "/",
    icon: Home,
  },
  {
    label: "PDV",
    path: "/pdv",
    icon: ShoppingCart,
  },
  {
    label: "Produtos",
    path: "/produtos",
    icon: Package,
  },
];

function obterNomePerfil(
  perfil: PerfilUsuario | undefined
): string {
  if (perfil === PerfilUsuario.Administrador) {
    return "Administrador";
  }

  if (perfil === PerfilUsuario.Operador) {
    return "Operador";
  }

  return "Usuário";
}

function obterIniciais(nome?: string): string {
  if (!nome?.trim()) {
    return "OP";
  }

  const partes = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 1) {
    return partes[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return `${partes[0][0]}${partes[partes.length - 1][0]}`
    .toUpperCase();
}

export function MainLayout() {
  const navigate = useNavigate();

  const usuario = useAuthStore(
    (state) => state.usuario
  );

  const logout = useAuthStore(
    (state) => state.logout
  );

  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const limparCaixa = useCaixaStore(
    (state) => state.limpar
  );

  const limparVenda = usePdvStore(
    (state) => state.limparVenda
  );

  const [menuAberto, setMenuAberto] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const nomeOperador = usuario?.nome ?? "Operador";
  const nomePerfil = obterNomePerfil(usuario?.perfil);
  const iniciais = obterIniciais(usuario?.nome);

  async function handleLogout() {
    if (saindo) {
      return;
    }

    setSaindo(true);

    try {
      limparVenda();
      limparCaixa();

      await logout();

      navigate("/login", {
        replace: true,
      });
    } finally {
      setSaindo(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--text)]">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setMenuAberto((valor) => !valor)
            }
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)] md:hidden"
            aria-label={
              menuAberto
                ? "Fechar menu"
                : "Abrir menu"
            }
          >
            {menuAberto
              ? <X size={20} />
              : <Menu size={20} />}
          </button>

          <NavLink
            to="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-700 text-sm font-bold text-white dark:bg-slate-200 dark:text-slate-900">
              AP
            </div>

            <div>
              <strong className="block text-base font-semibold leading-tight text-[var(--text-strong)]">
                Ágil PDV
              </strong>

              <span className="hidden text-xs text-[var(--text-muted)] sm:block">
                Automação comercial
              </span>
            </div>
          </NavLink>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <strong className="block max-w-48 truncate text-sm font-semibold leading-tight text-[var(--text-strong)]">
              {nomeOperador}
            </strong>

            <span className="block text-xs text-[var(--text-muted)]">
              {nomePerfil}

              {caixaAtual
                ? ` · Caixa #${caixaAtual.id}`
                : " · Sem caixa aberto"}
            </span>
          </div>

          <div
            title={nomeOperador}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] text-xs font-semibold text-[var(--text-strong)]"
          >
            {iniciais}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={saindo}
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={17} />

            <span className="hidden sm:inline">
              {saindo ? "Saindo..." : "Sair"}
            </span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside
          className={[
            "fixed inset-y-16 left-0 z-30 w-64 border-r border-[var(--border)]",
            "bg-[var(--surface)] p-4 transition-transform duration-200",
            "md:static md:block md:translate-x-0",
            menuAberto
              ? "translate-x-0"
              : "-translate-x-full",
          ].join(" ")}
        >
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() =>
                    setMenuAberto(false)
                  }
                  className={({ isActive }) =>
                    [
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                      isActive
                        ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white"
                        : "text-[var(--text)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]",
                    ].join(" ")
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-[var(--border)] pt-4 md:hidden">
            <p className="truncate text-sm font-semibold text-[var(--text-strong)]">
              {nomeOperador}
            </p>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {nomePerfil}
            </p>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {caixaAtual
                ? `Caixa #${caixaAtual.id} aberto`
                : "Nenhum caixa aberto"}
            </p>
          </div>
        </aside>

        {menuAberto && (
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMenuAberto(false)}
            className="fixed inset-0 top-16 z-20 bg-black/20 md:hidden"
          />
        )}

        <main className="min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
