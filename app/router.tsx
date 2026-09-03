import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { useAuthStore } from "../feature/auth/store/auth-store";

import { MainLayout } from "../layouts/MainLayout";

import { CaixaPage } from "../pages/CaixaPage";
import { FechamentoCaixaPage } from "../pages/FechamentoCaixaPage";
import { ClientesPage } from "../pages/ClientesPage";
import { FornecedoresPage } from "../pages/FornecedoresPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { PdvPage } from "../pages/PdvPage";
import { ProdutosPage } from "../pages/ProdutosPage";
import { RelatoriosPage } from "../pages/RelatoriosPage";
import { UsuariosPage } from "../pages/UsuariosPage";
import { VendasPage } from "../pages/VendasPage";

export function AppRouter() {
  const autenticado = useAuthStore(
    (state) => state.autenticado
  );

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

        <Route
          path="fornecedores"
          element={<FornecedoresPage />}
        />

        <Route
          path="usuarios"
          element={<UsuariosPage />}
        />

        <Route
          path="relatorios"
          element={<RelatoriosPage />}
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