import {
  Boxes,
  CircleDollarSign,
  Clock3,
  PackageSearch,
  ReceiptText,
  ShoppingCart,
  Truck,
  UserCog,
  UsersRound,
  WalletCards,
} from "lucide-react";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { AbrirCaixaModal } from "../feature/caixa/components/AbrirCaixaModal";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";

interface Atalho {
  titulo: string;
  descricao: string;
  path: string;
  icon: typeof ShoppingCart;
}

const atalhos: Atalho[] = [
  {
    titulo: "Nova venda",
    descricao: "Iniciar uma nova operação no PDV.",
    path: "/pdv",
    icon: ShoppingCart,
  },
  {
    titulo: "Produtos",
    descricao: "Consultar estoque e gerenciar produtos.",
    path: "/produtos",
    icon: PackageSearch,
  },
  {
    titulo: "Clientes",
    descricao: "Consultar e cadastrar clientes.",
    path: "/clientes",
    icon: UsersRound,
  },
  {
    titulo: "Vendas",
    descricao: "Consultar as vendas realizadas.",
    path: "/vendas",
    icon: ReceiptText,
  },
  {
    titulo: "Caixa",
    descricao: "Movimentações e fechamento do caixa.",
    path: "/caixa",
    icon: WalletCards,
  },
  {
    titulo: "Fornecedores",
    descricao: "Gerenciar os fornecedores cadastrados.",
    path: "/fornecedores",
    icon: Truck,
  },
  {
    titulo: "Usuários",
    descricao: "Gerenciar acessos ao sistema.",
    path: "/usuarios",
    icon: UserCog,
  },
];

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function HomePage() {
  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const loading = useCaixaStore(
    (state) => state.loading
  );

  const buscarCaixaAberto = useCaixaStore(
    (state) => state.buscarCaixaAberto
  );

  const [erroCaixa, setErroCaixa] = useState<string | null>(
    null
  );

  const [modalAbrirCaixa, setModalAbrirCaixa] =
    useState(false);

  useEffect(() => {
    async function carregarCaixa() {
      try {
        setErroCaixa(null);
        await buscarCaixaAberto();
      } catch {
        setErroCaixa(
          "Não foi possível consultar o caixa atual."
        );
      }
    }

    carregarCaixa();
  }, [buscarCaixaAberto]);

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Visão geral
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
            Início
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
            Acesse rapidamente as principais operações do sistema.
          </p>
        </header>

        <section className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <CircleDollarSign
                  size={19}
                  className="text-[var(--text-muted)]"
                />

                <h2 className="text-base font-semibold text-[var(--text-strong)]">
                  Caixa atual
                </h2>
              </div>

              {loading && !caixaAtual && (
                <p className="text-sm text-[var(--text-muted)]">
                  Consultando caixa...
                </p>
              )}

              {!loading && erroCaixa && (
                <p className="text-sm text-[var(--danger)]">
                  {erroCaixa}
                </p>
              )}

              {!loading && !erroCaixa && !caixaAtual && (
                <p className="text-sm text-[var(--text-muted)]">
                  Nenhum caixa aberto para este usuário.
                </p>
              )}

              {caixaAtual && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--success)]">
                    <span className="h-2 w-2 rounded-full bg-current" />
                    Aberto
                  </span>

                  <span className="text-[var(--text-muted)]">
                    Caixa #{caixaAtual.id}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                    <Clock3 size={15} />

                    {formatadorData.format(
                      new Date(caixaAtual.dataAbertura)
                    )}
                  </span>
                </div>
              )}
            </div>

            {caixaAtual && (
              <div className="sm:text-right">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Valor de abertura
                </p>

                <strong className="mt-1 block text-2xl font-semibold text-[var(--text-strong)]">
                  {formatadorMoeda.format(
                    caixaAtual.valorAbertura
                  )}
                </strong>
              </div>
            )}

            {!caixaAtual && !loading && (
              <button
                type="button"
                onClick={() => setModalAbrirCaixa(true)}
                className="inline-flex items-center justify-center rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
              >
                Abrir caixa
              </button>
            )}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center gap-2">
            <Boxes
              size={19}
              className="text-[var(--text-muted)]"
            />

            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Acesso rápido
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {atalhos.map((atalho) => {
              const Icon = atalho.icon;

              const exigeCaixa = atalho.path === "/pdv";
              const desabilitado =
                exigeCaixa && !caixaAtual;

              if (desabilitado) {
                return (
                  <div
                    key={atalho.path}
                    title="Abra um caixa para iniciar uma venda"
                    className="cursor-not-allowed rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 opacity-55"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
                      <Icon size={20} />
                    </div>

                    <h3 className="text-sm font-semibold text-[var(--text-strong)]">
                      {atalho.titulo}
                    </h3>

                    <p className="mt-1 text-sm leading-5 text-[var(--text-muted)]">
                      Abra um caixa para iniciar uma venda.
                    </p>
                  </div>
                );
              }

              return (
                <Link
                  key={atalho.path}
                  to={atalho.path}
                  className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)] transition group-hover:bg-slate-200 dark:group-hover:bg-slate-700">
                    <Icon size={20} />
                  </div>

                  <h3 className="text-sm font-semibold text-[var(--text-strong)]">
                    {atalho.titulo}
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-[var(--text-muted)]">
                    {atalho.descricao}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <AbrirCaixaModal
        aberto={modalAbrirCaixa}
        onClose={() => setModalAbrirCaixa(false)}
      />
    </>
  );
}