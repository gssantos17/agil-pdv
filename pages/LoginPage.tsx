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
    event: FormEvent<HTMLFormElement>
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
      setErro("Login ou senha inválidos.");
    }
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-950 px-4 py-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(170,59,255,0.32),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.25),_transparent_35%)]" />

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-white/95 p-6 shadow-2xl backdrop-blur dark:bg-slate-900/95 sm:p-8">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-600/30">
            <LogIn size={28} />
          </div>

          <h1 className="m-0 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Ágil PDV
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Entre com suas credenciais para acessar o sistema.
          </p>
        </header>

        <form
          className="space-y-5"
          onSubmit={handleSubmit}
        >
          <div>
            <label
              htmlFor="login"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Login
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="login"
                name="login"
                type="text"
                value={login}
                onChange={(event) => setLogin(event.target.value)}
                autoComplete="username"
                autoFocus
                disabled={loading}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                placeholder="Digite seu login"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="senha"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Senha
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="senha"
                name="senha"
                type={exibirSenha ? "text" : "password"}
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                autoComplete="current-password"
                disabled={loading}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                placeholder="Digite sua senha"
              />

              <button
                type="button"
                onClick={() => setExibirSenha((valor) => !valor)}
                disabled={loading}
                aria-label={
                  exibirSenha
                    ? "Ocultar senha"
                    : "Exibir senha"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700 disabled:cursor-not-allowed dark:hover:text-slate-200"
              >
                {exibirSenha
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {erro}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn size={18} />

            {loading
              ? "Entrando..."
              : "Entrar"}
          </button>
        </form>

        <footer className="mt-8 text-center text-xs text-slate-400">
          Ágil PDV · Sistema de automação comercial
        </footer>
      </section>
    </main>
  );
}