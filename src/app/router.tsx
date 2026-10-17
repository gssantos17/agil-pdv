import { useEffect } from "react";
import { toast } from "sonner";

import {
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import { useAuthStore } from "../feature/auth/store/auth-store";
import { PerfilUsuario } from "../types";

import { MainLayout } from "../layouts/MainLayout";

import { CaixaPage } from "../pages/CaixaPage";
import { FechamentoCaixaPage } from "../pages/FechamentoCaixaPage";
import { ClientesPage } from "../pages/clientes/ClientesPage";
import { FornecedoresPage } from "../pages/fornecedores/FornecedoresPage";
import { ContasPagarPage } from "../pages/financeiro/ContasPagarPage";
import { ContasReceberPage } from "../pages/financeiro/ContasReceberPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { PdvPage } from "../pages/PdvPage";
import { ProdutosPage } from "../pages/produtos/ProdutosPage";
import { RelatoriosPage } from "../pages/RelatoriosPage";
import { FluxoFinanceiroPage } from "../pages/relatorios/FluxoFinanceiroPage";
import { ContasFinanceirasPage } from "../pages/relatorios/ContasFinanceirasPage";
import { ConfiguracoesEmpresaPage } from "../pages/configuracoes/ConfiguracoesEmpresaPage";
import { UsuariosPage } from "../pages/usuarios/UsuariosPage";
import { VendasPage } from "../pages/VendasPage";
import { VouchersPage } from "../pages/vouchers/VouchersPage";
import { CategoriasPage } from "../pages/categorias/CategoriasPage";
import { RegrasPrecoPagamentoPage } from "../pages/configuracoes/RegrasPrecoPagamentoPage";
import { RegrasNegocioPage } from "../pages/configuracoes/RegrasNegocioPage";
import { RegrasDescontoProdutoPage } from "../pages/configuracoes/RegrasDescontoProdutoPage";

function RotaAdministrador() {
  const perfil = useAuthStore((state) => state.usuario?.perfil);

  return perfil === PerfilUsuario.Administrador
    ? <Outlet />
    : <Navigate to="/" replace />;
}

export function AppRouter() {
  const autenticado = useAuthStore(
    (state) => state.autenticado
  );
  const sessaoInicializada = useAuthStore(
    (state) => state.sessaoInicializada
  );

  useEffect(() => {
    void useAuthStore.getState().carregarSessao().catch((error: unknown) => {
      console.error("Erro ao validar a sessão:", error);
      toast.error("Não foi possível validar sua sessão. Verifique a conexão.");
    });
  }, []);

  if (!sessaoInicializada) {
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center text-sm text-[var(--text-muted)]"
      >
        Verificando sessão...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          autenticado
            ? <Navigate to="/" replace />
            : <LoginPage />
        }
      />

      <Route
        element={
          autenticado
            ? <MainLayout />
            : <Navigate to="/login" replace />
        }
      >
        <Route
          index
          element={<HomePage />}
        />

        <Route
          path="pdv"
          element={<PdvPage />}
        />

        <Route
          path="caixa"
          element={<CaixaPage />}
        />

        <Route
          path="caixa/fechamento"
          element={<FechamentoCaixaPage />}
        />

        <Route
          path="produtos"
          element={<ProdutosPage />}
        />

        <Route
          path="clientes"
          element={<ClientesPage />}
        />

        <Route
          path="vendas"
          element={<VendasPage />}
        />

        <Route element={<RotaAdministrador />}>
          <Route path="categorias" element={<CategoriasPage />} />
          <Route
            path="fornecedores"
            element={<FornecedoresPage />}
          />

          <Route
            path="usuarios"
            element={<UsuariosPage />}
          />
          <Route path="vouchers" element={<VouchersPage />} />
          <Route path="configuracoes/acrescimos-pagamento" element={<RegrasPrecoPagamentoPage />} />
          <Route path="configuracoes/regras-negocio" element={<RegrasNegocioPage />} />
          <Route path="configuracoes/descontos-produtos" element={<RegrasDescontoProdutoPage />} />
          <Route
            path="configuracoes/empresa"
            element={<ConfiguracoesEmpresaPage />}
          />

          <Route
            path="financeiro/contas-pagar"
            element={<ContasPagarPage />}
          />

          <Route
            path="relatorios/vendas"
            element={<RelatoriosPage />}
          />
          <Route
            path="relatorios/fluxo-financeiro"
            element={<FluxoFinanceiroPage />}
          />
          <Route
            path="relatorios/contas-financeiras"
            element={<ContasFinanceirasPage />}
          />
        </Route>

        <Route
          path="financeiro/contas-receber"
          element={<ContasReceberPage />}
        />

      </Route>

      <Route
        path="/pdv/tela"
        element={
          autenticado
            ? <PdvPage />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
