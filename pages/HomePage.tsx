import {
  Boxes,
  PackageSearch,
  ReceiptText,
  ShoppingCart,
  Truck,
  UserCog,
  UsersRound,
  WalletCards,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import { AtalhoCard } from "../components/home/AtalhoCard";
import { CaixaStatusCard } from "../components/home/CaixaStatusCard";

import { AbrirCaixaModal } from "../feature/caixa/components/AbrirCaixaModal";
import { FecharCaixaModal } from "../feature/caixa/components/FecharCaixaModal";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";

interface Atalho {
  titulo: string;
  descricao: string;
  path: string;
  icon: typeof ShoppingCart;
  exigeCaixa?: boolean;
  destaque?: boolean;
}

const atalhosOperacao: Atalho[] = [
  {
    titulo: "Nova venda",
    descricao: "Iniciar uma nova operação no PDV.",
    path: "/pdv",
    icon: ShoppingCart,
    exigeCaixa: true,
    destaque: true,
  },
  {
    titulo: "Caixa",
    descricao: "Movimentações e fechamento do caixa.",
    path: "/caixa",
    icon: WalletCards,
  },
  {
    titulo: "Vendas",
    descricao: "Consultar as vendas realizadas.",
    path: "/vendas",
    icon: ReceiptText,
  },
];

const atalhosCadastros: Atalho[] = [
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

  const [modalFecharCaixa, setModalFecharCaixa] =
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

        <CaixaStatusCard
          caixaAtual={caixaAtual}
          loading={loading}
          erro={erroCaixa}
          onAbrirCaixa={() => setModalAbrirCaixa(true)}
          onFecharCaixa={() => setModalFecharCaixa(true)}
        />

        <section className="mb-8">
          <div className="mb-4 flex items-center gap-2">
            <Boxes
              size={19}
              className="text-[var(--text-muted)]"
            />

            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Operação
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {atalhosOperacao.map((atalho) => (
              <AtalhoCard
                key={atalho.path}
                titulo={atalho.titulo}
                descricao={atalho.descricao}
                path={atalho.path}
                icon={atalho.icon}
                destaque={atalho.destaque}
                desabilitado={
                  Boolean(atalho.exigeCaixa) && !caixaAtual
                }
                motivoDesabilitado="Abra um caixa para iniciar uma venda."
              />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center gap-2">
            <Boxes
              size={19}
              className="text-[var(--text-muted)]"
            />

            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Cadastros
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {atalhosCadastros.map((atalho) => (
              <AtalhoCard
                key={atalho.path}
                titulo={atalho.titulo}
                descricao={atalho.descricao}
                path={atalho.path}
                icon={atalho.icon}
              />
            ))}
          </div>
        </section>
      </div>

      <AbrirCaixaModal
        aberto={modalAbrirCaixa}
        onClose={() => setModalAbrirCaixa(false)}
      />

      <FecharCaixaModal
        aberto={modalFecharCaixa}
        onClose={() => setModalFecharCaixa(false)}
      />
    </>
  );
}