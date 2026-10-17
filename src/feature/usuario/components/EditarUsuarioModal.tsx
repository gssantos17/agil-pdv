import {
  LoaderCircle,
  UserRoundCog,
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

interface EditarUsuarioModalProps {
  aberto: boolean;
  usuario: Usuario | null;
  onClose: () => void;
  onUsuarioAtualizado: (usuario: Usuario) => void;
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

export function EditarUsuarioModal({
  aberto,
  usuario,
  onClose,
  onUsuarioAtualizado,
}: EditarUsuarioModalProps) {
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [login, setLogin] = useState("");
  const [perfil, setPerfil] = useState<PerfilUsuario>(
    PerfilUsuario.Administrador
  );
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [previousProps, setPreviousProps] = useState({
    aberto: false,
    usuario: null as Usuario | null,
  });

  if (
    previousProps.aberto !== aberto ||
    (aberto && previousProps.usuario !== usuario)
  ) {
    setPreviousProps({ aberto, usuario });

    if (aberto && usuario) {
      setNome(usuario.nome);
      setLogin(usuario.login);
      setPerfil(usuario.perfil);
      setSenhaAtual("");
      setNovaSenha("");
      setErro(null);
    }
  }

  useEffect(() => {
    if (!aberto || !usuario) {
      return;
    }

    const timeout = window.setTimeout(() => {
      nomeInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto, usuario]);

  function limparFormulario() {
    setNome("");
    setLogin("");
    setPerfil(PerfilUsuario.Administrador);
    setSenhaAtual("");
    setNovaSenha("");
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

    if (!usuario) {
      return;
    }

    const nomeNormalizado = nome.trim();
    const loginNormalizado = login.trim();
    const novaSenhaNormalizada = novaSenha.trim();
    const senhaAtualNormalizada = senhaAtual.trim();

    if (!nomeNormalizado) {
      setErro("Informe o nome do usuário.");
      nomeInputRef.current?.focus();
      return;
    }

    if (!loginNormalizado) {
      setErro("Informe o login do usuário.");
      return;
    }

    if (novaSenhaNormalizada && novaSenhaNormalizada.length < 6) {
      setErro("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenhaNormalizada && !senhaAtualNormalizada) {
      setErro("Informe a senha atual para alterar a senha.");
      return;
    }

    setErro(null);
    setLoading(true);

    try {
      await usuarioService.atualizar(usuario.id, {
        nome: nomeNormalizado,
        login: loginNormalizado,
        perfil,
      });

      if (novaSenhaNormalizada) {
        await usuarioService.alterarSenha(usuario.id, {
          senhaAtual: senhaAtualNormalizada,
          novaSenha: novaSenhaNormalizada,
        });
      }

      const usuarioAtualizado = {
        ...usuario,
        nome: nomeNormalizado,
        login: loginNormalizado,
        perfil,
      };

      limparFormulario();
      onUsuarioAtualizado(usuarioAtualizado);
      onClose();
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      setErro(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível atualizar o usuário."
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
      titulo="Editar usuário"
      descricao="Atualize os dados do usuário e, se necessário, redefina a senha."
      icon={UserRoundCog}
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
            form="form-edicao-usuario"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading ? "Salvando..." : "Salvar alterações"}
          </button>
        </>
      }
    >
      <form
        id="form-edicao-usuario"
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

          <div className="md:col-span-2 border-t border-[var(--border)] pt-4">
            <h3 className="mb-3 text-sm font-semibold text-[var(--text-strong)]">
              Alterar senha
            </h3>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-strong)]">
              Senha atual
            </label>

            <input
              type="password"
              value={senhaAtual}
              onChange={(event) => setSenhaAtual(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              placeholder="Opcional"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-strong)]">
              Nova senha
            </label>

            <input
              type="password"
              value={novaSenha}
              onChange={(event) => setNovaSenha(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] outline-none transition focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
        </div>
      </form>
    </ModalBase>
  );
}
