
import {
  BarChart3,
  BadgePercent,
  Building2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Home,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Percent,
  Settings,
  ShoppingCart,
  Tags,
  Users,
  WalletCards,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { createPortal } from "react-dom";

import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuthStore } from "../feature/auth/store/auth-store";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";
import { usePdvStore } from "../feature/pdv/store/pdv-store";
import { configuracaoEmpresaService } from "../services/configuracaoEmpresaService";
import { obterUrlRecursoApi } from "../services/api";
import type { ConfiguracaoEmpresa } from "../domain/empresa/types";

import { PerfilUsuario } from "../types";

interface SubmenuLink {
  label: string;
  path: string;
}

interface MenuItem {
  label: string;
  path?: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  children?: SubmenuLink[];
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

interface SubmenuPosition {
  top: number;
  left: number;
}

const menuGroups: MenuGroup[] = [
  {
    label: "Operação",
    items: [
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
        label: "Caixa",
        path: "/caixa",
        icon: WalletCards,
      },
      {
        label: "Vendas",
        path: "/vendas",
        icon: ShoppingCart,
      },
    ],
  },
  {
    label: "Cadastros",
    items: [
      {
        label: "Produtos",
        path: "/produtos",
        icon: Package,
      },
      {
        label: "Clientes",
        path: "/clientes",
        icon: Users,
      },
      {
        label: "Fornecedores",
        path: "/fornecedores",
        icon: Building2,
        adminOnly: true,
      },
      {
        label: "Categorias",
        path: "/categorias",
        icon: Tags,
        adminOnly: true,
      },
    ],
  },
  {
    label: "Financeiro",
    items: [
      {
        label: "Contas a receber",
        path: "/financeiro/contas-receber",
        icon: CircleDollarSign,
      },
      {
        label: "Contas a pagar",
        path: "/financeiro/contas-pagar",
        icon: ReceiptText,
        adminOnly: true,
      },
    ],
  },
  {
    label: "Relatórios",
    items: [
      {
        label: "Relatórios",
        icon: BarChart3,
        adminOnly: true,
        children: [
          {
            label: "Vendas",
            path: "/relatorios/vendas",
          },
          {
            label: "Fluxo financeiro",
            path: "/relatorios/fluxo-financeiro",
          },
          {
            label: "Contas a pagar e receber",
            path: "/relatorios/contas-financeiras",
          },
        ],
      },
    ],
  },
  {
    label: "Administração",
    items: [
      {
        label: "Usuários",
        path: "/usuarios",
        icon: Users,
        adminOnly: true,
      },
      {
        label: "Vouchers",
        path: "/vouchers",
        icon: BadgePercent,
        adminOnly: true,
      },
      {
        label: "Acréscimos por pagamento",
        path: "/configuracoes/acrescimos-pagamento",
        icon: Percent,
        adminOnly: true,
      },
      {
        label: "Regras de negócio",
        path: "/configuracoes/regras-negocio",
        icon: Settings,
        adminOnly: true,
      },
      {
        label: "Descontos por produto",
        path: "/configuracoes/descontos-produtos",
        icon: BadgePercent,
        adminOnly: true,
      },
      {
        label: "Configurações da empresa",
        path: "/configuracoes/empresa",
        icon: Settings,
        adminOnly: true,
      },
    ],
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
  const location = useLocation();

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
  const [submenusAbertos, setSubmenusAbertos] =
    useState<Record<string, boolean>>({});
  const [submenuPosition, setSubmenuPosition] =
    useState<SubmenuPosition | null>(null);
  const submenuButtonRef = useRef<HTMLButtonElement>(null);
  const [saindo, setSaindo] = useState(false);
  const [configuracaoEmpresa, setConfiguracaoEmpresa] =
    useState<ConfiguracaoEmpresa | null>(null);

  useEffect(() => {
    let ativo = true;
    const carregarConfiguracao = () => {
      configuracaoEmpresaService
        .obterPublica()
        .then((configuracao) => {
          if (ativo) {
            setConfiguracaoEmpresa(configuracao);
            document.title = configuracao.nomeAplicacao;
          }
        })
        .catch((error: unknown) => {
          console.error("Não foi possível carregar a identidade da empresa:", error);
        });
    };

    const atualizarConfiguracao = (event: Event) => {
      if (event instanceof CustomEvent) {
        const configuracao = event.detail as ConfiguracaoEmpresa;
        setConfiguracaoEmpresa(configuracao);
        document.title = configuracao.nomeAplicacao;
        return;
      }

      carregarConfiguracao();
    };

    carregarConfiguracao();
    window.addEventListener(
      configuracaoEmpresaService.eventoAtualizada,
      atualizarConfiguracao
    );
    return () => {
      ativo = false;
      window.removeEventListener(
        configuracaoEmpresaService.eventoAtualizada,
        atualizarConfiguracao
      );
    };
  }, []);

  const nomeOperador = usuario?.nome ?? "Operador";
  const nomePerfil = obterNomePerfil(usuario?.perfil);
  const iniciais = obterIniciais(usuario?.nome);
  const gruposVisiveis = menuGroups
    .map((grupo) => ({
      ...grupo,
      items: grupo.items.filter(
        (item) =>
          !("adminOnly" in item && item.adminOnly) ||
          usuario?.perfil === PerfilUsuario.Administrador
      ),
    }))
    .filter((grupo) => grupo.items.length > 0);

  useEffect(() => {
    const atualizarPosicao = () => {
      const botao = submenuButtonRef.current;
      if (!botao) {
        return;
      }

      const limites = botao.getBoundingClientRect();
      setSubmenuPosition({
        top: Math.max(8, Math.min(limites.top, window.innerHeight - 80)),
        left: limites.right + 8,
      });
    };

    const submenuAberto =
      Object.values(submenusAbertos).some(Boolean) ||
      location.pathname.startsWith("/relatorios");
    if (!submenuAberto) {
      return;
    }

    atualizarPosicao();
    window.addEventListener("resize", atualizarPosicao);
    window.addEventListener("scroll", atualizarPosicao, true);

    return () => {
      window.removeEventListener("resize", atualizarPosicao);
      window.removeEventListener("scroll", atualizarPosicao, true);
    };
  }, [location.pathname, submenusAbertos]);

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
    } catch (error) {
      console.error("Erro ao encerrar sessão:", error);
      toast.error("Não foi possível confirmar o encerramento da sessão.");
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
            {configuracaoEmpresa?.logoUrl ? (
              <img
                src={obterUrlRecursoApi(configuracaoEmpresa.logoUrl)}
                alt=""
                className="h-9 w-9 rounded-lg object-contain"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-700 text-sm font-bold text-white dark:bg-slate-200 dark:text-slate-900">
                AP
              </div>
            )}

            <div>
              <strong className="block text-base font-semibold leading-tight text-[var(--text-strong)]">
                {configuracaoEmpresa?.nomeAplicacao || "Ágil PDV"}
              </strong>

              <span className="hidden text-xs text-[var(--text-muted)] sm:block">
                {configuracaoEmpresa?.nomeFantasia || "Automação comercial"}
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
            "fixed inset-y-16 left-0 z-30 w-72 border-r border-[var(--border)] bg-[var(--surface)]",
            "transition-transform duration-200 md:static md:block md:translate-x-0",
            menuAberto ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
        >
          <div className="flex h-full flex-col p-4">
            <nav className="space-y-5 overflow-y-auto pb-4">
              {gruposVisiveis.map((grupo) => (
                <div key={grupo.label} className="space-y-2">
                  <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    {grupo.label}
                  </p>

                  <div className="space-y-1">
                    {grupo.items.map((item) => {
                      const Icon = item.icon;
                      const subitemAtivo = item.children?.some(
                        (subitem) => location.pathname === subitem.path
                      ) ?? false;
                      const submenuAberto =
                        submenusAbertos[item.label] ?? subitemAtivo;

                      return (
                        <div key={item.path ?? item.label} className="relative">
                          {item.children?.length ? (
                            <>
                              <button
                                ref={submenuButtonRef}
                                type="button"
                                aria-expanded={submenuAberto}
                                onClick={() =>
                                  setSubmenusAbertos((estado) => ({
                                    ...estado,
                                    [item.label]: !submenuAberto,
                                  }))
                                }
                                className={[
                                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition",
                                  subitemAtivo
                                    ? "bg-slate-200 text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                                    : "text-[var(--text)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]",
                                ].join(" ")}
                              >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                                  <Icon size={16} />
                                </span>
                                <span className="flex-1">{item.label}</span>
                                <ChevronDown
                                  size={16}
                                  className={[
                                    "transition-transform md:hidden",
                                    submenuAberto ? "rotate-180" : "",
                                  ].join(" ")}
                                />
                                <ChevronRight
                                  size={16}
                                  className={[
                                    "hidden transition-transform md:block",
                                    submenuAberto ? "translate-x-0.5" : "",
                                  ].join(" ")}
                                />
                              </button>
                              {submenuAberto && (
                                <>
                                  <div className="ml-7 mt-1 space-y-1 border-l border-[var(--border)] pl-4 md:hidden">
                                    {item.children.map((subitem) => (
                                      <NavLink
                                        key={subitem.path}
                                        to={subitem.path}
                                        onClick={() => setMenuAberto(false)}
                                        className={({ isActive }) =>
                                          [
                                            "block rounded-lg px-3 py-2 text-sm transition",
                                            isActive
                                              ? "font-semibold text-[var(--text-strong)]"
                                              : "text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]",
                                          ].join(" ")
                                        }
                                      >
                                        {subitem.label}
                                      </NavLink>
                                    ))}
                                  </div>
                                  {submenuPosition &&
                                    createPortal(
                                      <div
                                        className="fixed z-[60] hidden w-48 space-y-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lg md:block"
                                        style={{
                                          top: submenuPosition.top,
                                          left: submenuPosition.left,
                                        }}
                                      >
                                        {item.children.map((subitem) => (
                                          <NavLink
                                            key={subitem.path}
                                            to={subitem.path}
                                            onClick={() => setMenuAberto(false)}
                                            className={({ isActive }) =>
                                              [
                                                "block rounded-lg px-3 py-2 text-sm transition",
                                                isActive
                                                  ? "bg-[var(--surface-secondary)] font-semibold text-[var(--text-strong)]"
                                                  : "text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]",
                                              ].join(" ")
                                            }
                                          >
                                            {subitem.label}
                                          </NavLink>
                                        ))}
                                      </div>,
                                      document.body
                                    )}
                                </>
                              )}
                            </>
                          ) : (
                            <NavLink
                              to={item.path ?? "/"}
                              end={item.path === "/"}
                              onClick={() => setMenuAberto(false)}
                              className={({ isActive }) =>
                                [
                                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                                  isActive
                                    ? "bg-slate-200 text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                                    : "text-[var(--text)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]",
                                ].join(" ")
                              }
                            >
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                                <Icon size={16} />
                              </span>
                              <span>{item.label}</span>
                            </NavLink>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="mt-auto border-t border-[var(--border)] pt-4 md:hidden">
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
