import {
  BarChart3,
  PackageSearch,
  ReceiptText,
  ShoppingCart,
  Truck,
  UsersRound,
  WalletCards,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import { toast } from "sonner";

import { AtalhoCard } from "../components/home/AtalhoCard";
import { CaixaStatusCard } from "../components/home/CaixaStatusCard";
import { BackupManualCard } from "../components/home/BackupManualCard";
import { ResumoAdministradorCard } from "../components/home/ResumoAdministradorCard";

import { AbrirCaixaModal } from "../feature/caixa/components/AbrirCaixaModal";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";
import { useAuthStore } from "../feature/auth/store/auth-store";
import { PerfilUsuario } from "../types";

interface Atalho {
  titulo: string;
  descricao: string;
  path: string;
  icon: typeof ShoppingCart;
  exigeCaixa?: boolean;
  adminOnly?: boolean;
  destaque?: boolean;
}

const atalhosAcessoRapido: Atalho[] = [
  {
    titulo: "Nova venda",
    descricao: "Ativar o PDV",
    path: "/pdv",
    icon: ShoppingCart,
    exigeCaixa: true,
    destaque: true,
  },
  {
    titulo: "Caixa",
    descricao: "Movimentações",
    path: "/caixa",
    icon: WalletCards,
  },
  {
    titulo: "Vendas",
    descricao: "Histórico",
    path: "/vendas",
    icon: ReceiptText,
  },
  {
    titulo: "Produtos",
    descricao: "Estoque",
    path: "/produtos",
    icon: PackageSearch,
  },
  {
    titulo: "Clientes",
    descricao: "Cadastro",
    path: "/clientes",
    icon: UsersRound,
  },
  {
    titulo: "Fornecedores",
    descricao: "Parceiros",
    path: "/fornecedores",
    icon: Truck,
    adminOnly: true,
  },
  {
    titulo: "Relatórios de vendas",
    descricao: "Indicadores do negócio",
    path: "/relatorios/vendas",
    icon: BarChart3,
    adminOnly: true,
  },
];

export function HomePage() {
  const ehAdministrador = useAuthStore(
    (state) => state.usuario?.perfil === PerfilUsuario.Administrador
  );

  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const loading = useCaixaStore(
    (state) => state.loading
  );

  const buscarCaixaAberto = useCaixaStore(
    (state) => state.buscarCaixaAberto
  );

  const [
    modalAbrirCaixa,
    setModalAbrirCaixa,
  ] = useState(false);
  const atalhosVisiveis = atalhosAcessoRapido.filter(
    (atalho) => !atalho.adminOnly || ehAdministrador
  );

  useEffect(() => {
    async function carregarCaixa() {
      try {
        await buscarCaixaAberto();
      } catch {
        toast.error(
          "Não foi possível consultar o caixa atual."
        );
      }
    }

    void carregarCaixa();
  }, [buscarCaixaAberto]);

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Visão geral
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
            Início
          </h1>
        </header>

        {ehAdministrador && <ResumoAdministradorCard />}

        <div className="mb-6">
          <CaixaStatusCard
            caixaAtual={caixaAtual}
            loading={loading}
            onAbrirCaixa={() =>
              setModalAbrirCaixa(true)
            }
          />
        </div>

        <BackupManualCard />

        <section>
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[var(--text-strong)]">
              Acesso rápido
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {atalhosVisiveis.map((atalho) => (
              <AtalhoCard
                key={atalho.path}
                titulo={atalho.titulo}
                descricao={atalho.descricao}
                path={atalho.path}
                icon={atalho.icon}
                destaque={atalho.destaque}
                desabilitado={
                  Boolean(atalho.exigeCaixa) &&
                  !caixaAtual
                }
                motivoDesabilitado="Abra um caixa para iniciar uma venda."
              />
            ))}
          </div>
        </section>
      </div>

      <AbrirCaixaModal
        aberto={modalAbrirCaixa}
        onClose={() =>
          setModalAbrirCaixa(false)
        }
      />
    </>
  );
}
