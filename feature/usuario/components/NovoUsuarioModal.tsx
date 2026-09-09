import {
  LoaderCircle,
  UserRoundPlus,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { ModalBase } from "../../../components/ModalBase";
import { usuarioService } from "../../../services/usuarioService";

import {
  PerfilUsuario,
  type Usuario,
} from "../../../types";

interface NovoUsuarioModalProps {
  aberto: boolean;
  onClose: () => void;
  onUsuarioCadastrado: (usuario: Usuario) => void;
}

const perfilOpcoes = [
  {
    value: PerfilUsuario.Administrador,
    label: "Administrador",
  },
  {
    value: PerfilUsuario.Operador,
    label: "Operador",
  },
];

export function NovoUsuarioModal({
  aberto,
  onClose,
  onUsuarioCadastrado,
}: NovoUsuarioModalProps) {
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [perfil, setPerfil] = useState<PerfilUsuario>(
    PerfilUsuario.Administrador
  );
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setErro(null);

    const timeout = window.setTimeout(() => {
      nomeInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  function limparFormulario() {
    setNome("");
    setLogin("");
    setSenha("");
    setPerfil(PerfilUsuario.Administrador);
    setErro(null);
  }

  function handleClose() {
    if (loading) {
      return;
    }

    limparFormulario();
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const nomeNormalizado = nome.trim();
    const loginNormalizado = login.trim();
    const senhaNormalizada = senha.trim();

    if (!nomeNormalizado) {
      setErro("Informe o nome do usuário.");
      nomeInputRef.current?.focus();
      return;
    }

    if (!loginNormalizado) {
      setErro("Informe o login do usuário.");
      return;
    }

    if (senhaNormalizada.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setErro(null);
    setLoading(true);

    try {
      const usuario = await usuarioService.cadastrar({
        nome: nomeNormalizado,
        login: loginNormalizado,
        senha: senhaNormalizada,
        perfil,
      });

      limparFormulario();
      onUsuarioCadastrado(usuario);
      onClose();
    } catch (error) {
      console.error("Erro ao cadastrar usuário:", error);
      setErro(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível cadastrar o usuário."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="lg"
      titulo="Novo usuário"
      descricao="Cadastre um novo acesso ao sistema com nome, login, perfil e senha inicial."
      icon={UserRoundPlus}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-cadastro-usuario"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading ? "Salvando..." : "Salvar usuário"}
          </button>
        </>
      }
    >
      <form
        id="form-cadastro-usuario"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
            {erro}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-strong)]">
              Nome completo
            </label>

            <input
              ref={nomeInputRef}
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              placeholder="Ex.: Maria da Silva"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-strong)]">
              Login
            </label>

            <input
              type="text"
              value={login}
              onChange={(event) => setLogin(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              placeholder="Ex.: maria.silva"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-strong)]">
              Perfil
            </label>

            <select
              value={perfil}
              onChange={(event) =>
                setPerfil(Number(event.target.value) as PerfilUsuario)
              }
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            >
              {perfilOpcoes.map((opcao) => (
                <option key={opcao.value} value={opcao.value}>
                  {opcao.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-strong)]">
              Senha inicial
            </label>

            <input
              type="password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
        </div>
      </form>
    </ModalBase>
  );
}
