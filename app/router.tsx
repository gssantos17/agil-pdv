import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { useAuthStore } from "../feature/auth/store/auth-store";

import { MainLayout } from "../layouts/MainLayout";

import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { PlaceholderPage } from "../pages/PlaceholderPage";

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
          element={
            <PlaceholderPage
              titulo="Ponto de venda"
              descricao="A tela de vendas será implementada aqui."
            />
          }
        />

        <Route
          path="caixa"
          element={
            <PlaceholderPage
              titulo="Caixa"
              descricao="A abertura, movimentação e o fechamento do caixa serão implementados aqui."
            />
          }
        />

        <Route
          path="produtos"
          element={
            <PlaceholderPage
              titulo="Produtos"
              descricao="O cadastro e a consulta de produtos serão implementados aqui."
            />
          }
        />

        <Route
          path="clientes"
          element={
            <PlaceholderPage
              titulo="Clientes"
              descricao="O cadastro e a consulta de clientes serão implementados aqui."
            />
          }
        />

        <Route
          path="vendas"
          element={
            <PlaceholderPage
              titulo="Vendas"
              descricao="O histórico de vendas será implementado aqui."
            />
          }
        />

        <Route
          path="fornecedores"
          element={
            <PlaceholderPage
              titulo="Fornecedores"
              descricao="O cadastro e a consulta de fornecedores serão implementados aqui."
            />
          }
        />

        <Route
          path="usuarios"
          element={
            <PlaceholderPage
              titulo="Usuários"
              descricao="A administração de usuários será implementada aqui."
            />
          }
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}