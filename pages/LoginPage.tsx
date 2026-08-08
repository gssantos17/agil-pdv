import {
  type FormEvent,
  useState,
} from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  UserRound,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuthStore } from "../feature/auth/store/auth-store";

export function LoginPage() {
  const navigate = useNavigate();

  const loginUsuario = useAuthStore(
    (state) => state.login
  );

  const loading = useAuthStore(
    (state) => state.loading
  );

  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [exibirSenha, setExibirSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    const loginNormalizado = login.trim();

    if (!loginNormalizado || !senha) {
      setErro("Informe o login e a senha.");
      return;
    }

    setErro(null);

    try {
      await loginUsuario({
        login: loginNormalizado,
        senha,
      });

      navigate("/", {
        replace: true,
      });
    } catch {
      toast.error("Login ou senha inválidos.");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-slate-200/50 blur-3xl dark:bg-slate-800/30" />
      </div>

      <section className="relative z-10 w-full max-w-sm">
        <header className="mb-8">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-strong)] shadow-[var(--shadow-sm)]">
            <LogIn size={20} />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-strong)]">
            Acessar o Ágil PDV
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
            Informe suas credenciais para continuar.
          </p>
        </header>

        <form
          className="space-y-5"
          onSubmit={handleSubmit}
        >
          <div>
            <label
              htmlFor="login"
              className="mb-2 block text-sm font-medium text-[var(--text-strong)]"
            >
              Login
            </label>

            <div className="relative">
              <UserRound
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                id="login"
                name="login"
                type="text"
                value={login}
                onChange={(event) => {
                  setLogin(event.target.value);

                  if (erro) {
                    setErro(null);
                  }
                }}
                autoComplete="username"
                autoFocus
                disabled={loading}
                placeholder="Digite seu login"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="senha"
              className="mb-2 block text-sm font-medium text-[var(--text-strong)]"
            >
              Senha
            </label>

            <div className="relative">
              <LockKeyhole
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                id="senha"
                name="senha"
                type={exibirSenha ? "text" : "password"}
                value={senha}
                onChange={(event) => {
                  setSenha(event.target.value);

                  if (erro) {
                    setErro(null);
                  }
                }}
                autoComplete="current-password"
                disabled={loading}
                placeholder="Digite sua senha"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-11 text-sm text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() =>
                  setExibirSenha((valor) => !valor)
                }
                disabled={loading}
                aria-label={
                  exibirSenha
                    ? "Ocultar senha"
                    : "Exibir senha"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed"
              >
                {exibirSenha
                  ? <EyeOff size={17} />
                  : <Eye size={17} />}
              </button>
            </div>
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
            >
              {erro}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            <LogIn size={17} />

            {loading
              ? "Entrando..."
              : "Entrar"}
          </button>
        </form>

        <footer className="mt-8 border-t border-[var(--border)] pt-5 text-center text-xs text-[var(--text-muted)]">
          Ágil PDV · Sistema de automação comercial
        </footer>
      </section>
    </main>
  );
}
