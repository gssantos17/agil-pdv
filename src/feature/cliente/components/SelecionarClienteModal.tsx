import {
  LoaderCircle,
  Search,
  UserPlus,
  UsersRound,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { ModalBase } from "../../../components/ModalBase";
import { clienteService } from "../../../services/clienteService";
import { useAuthStore } from "../../auth/store/auth-store";

import { PerfilUsuario, type Cliente } from "../../../types";

import { CadastroRapidoClienteModal } from "./CadastroRapidoClienteModal";

interface SelecionarClienteModalProps {
  aberto: boolean;
  onClose: () => void;
  onSelecionar: (cliente: Cliente) => void;
}

function formatarDocumento(documento: string | null): string {
  if (!documento) {
    return "Não informado";
  }

  return documento;
}

function formatarTelefone(telefone: string | null): string {
  if (!telefone) {
    return "Não informado";
  }

  return telefone;
}

export function SelecionarClienteModal({
  aberto,
  onClose,
  onSelecionar,
}: SelecionarClienteModalProps) {
  const ehAdministrador = useAuthStore(
    (state) => state.usuario?.perfil === PerfilUsuario.Administrador
  );

  const inputRef = useRef<HTMLInputElement>(null);

  const [termo, setTermo] = useState("");
  const [clientes, setClientes] = useState<Cliente[]>([]);

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [
    modalCadastroRapidoAberto,
    setModalCadastroRapidoAberto,
  ] = useState(false);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const termoNormalizado = termo.trim();

    if (termoNormalizado.length < 2) {
      return;
    }

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setErro(null);

      try {
        const resultado = await clienteService.buscar(
          termoNormalizado
        );

        setClientes(resultado);
      } catch {
        setClientes([]);
        setErro("Não foi possível buscar os clientes.");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto, termo]);

  function limparEstado() {
    setTermo("");
    setClientes([]);
    setErro(null);
    setLoading(false);
    setModalCadastroRapidoAberto(false);
  }

  function handleClose() {
    if (loading) {
      return;
    }

    limparEstado();
    onClose();
  }

  function handleSelecionar(cliente: Cliente) {
    onSelecionar(cliente);
    limparEstado();
    onClose();
  }

  function handleClienteCadastrado(cliente: Cliente) {
    onSelecionar(cliente);
    setModalCadastroRapidoAberto(false);
    limparEstado();
    onClose();
  }

  const termoValido = termo.trim().length >= 2;

  return (
    <>
      <ModalBase
        aberto={aberto}
        onClose={handleClose}
        bloqueado={loading}
        largura="lg"
        titulo="Selecionar cliente"
        descricao="Pesquise pelo nome, apelido, CPF/CNPJ ou telefone."
        icon={UsersRound}
        footer={
          <>
            {ehAdministrador && (
              <button
                type="button"
                onClick={() =>
                  setModalCadastroRapidoAberto(true)
                }
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserPlus size={17} />
                Cadastro rápido
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              Fechar
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <label
              htmlFor="buscaCliente"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Buscar cliente
            </label>

            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                ref={inputRef}
                id="buscaCliente"
                name="buscaCliente"
                type="search"
                value={termo}
                onChange={(event) => {
                  const novoTermo = event.target.value;
                  setTermo(novoTermo);

                  if (novoTermo.trim().length < 2) {
                    setClientes([]);
                    setErro(null);
                  }
                }}
                placeholder="Digite pelo menos 2 caracteres"
                autoComplete="off"
                disabled={loading}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-11 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              />

              {loading && (
                <LoaderCircle
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[var(--text-muted)]"
                />
              )}
            </div>

            <p className="mt-2 text-xs text-[var(--text-muted)]">
              A busca é realizada automaticamente.
            </p>
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
            >
              {erro}
            </div>
          )}

          {!termoValido && (
            <div className="rounded-lg border border-dashed border-[var(--border)] px-4 py-8 text-center">
              <Search
                size={24}
                className="mx-auto text-[var(--text-muted)]"
              />

              <p className="mt-3 text-sm font-semibold text-[var(--text-strong)]">
                Pesquise um cliente
              </p>

              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Digite pelo menos dois caracteres para iniciar.
              </p>
            </div>
          )}

          {termoValido &&
            !loading &&
            !erro &&
            clientes.length === 0 && (
              <div className="rounded-lg border border-dashed border-[var(--border)] px-4 py-8 text-center">
                <UsersRound
                  size={24}
                  className="mx-auto text-[var(--text-muted)]"
                />

                <p className="mt-3 text-sm font-semibold text-[var(--text-strong)]">
                  Nenhum cliente encontrado
                </p>

                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Tente outro termo ou utilize o cadastro
                  rápido.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setModalCadastroRapidoAberto(true)
                  }
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:bg-[var(--surface-secondary)]"
                >
                  <UserPlus size={17} />
                  Cadastrar cliente
                </button>
              </div>
            )}

          {clientes.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-[var(--border)]">
              <div className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  {clientes.length} cliente
                  {clientes.length === 1 ? "" : "s"} encontrado
                  {clientes.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="max-h-80 divide-y divide-[var(--border)] overflow-y-auto">
                {clientes.map((cliente) => (
                  <button
                    key={cliente.id}
                    type="button"
                    onClick={() =>
                      handleSelecionar(cliente)
                    }
                    className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-[var(--surface-secondary)]"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-semibold text-[var(--text-strong)]">
                        {cliente.nome}
                      </strong>

                      {cliente.apelido && (
                        <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                          Apelido: {cliente.apelido}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                        <span>
                          CPF/CNPJ:{" "}
                          {formatarDocumento(
                            cliente.cpfCnpj
                          )}
                        </span>

                        <span>
                          Telefone:{" "}
                          {formatarTelefone(
                            cliente.telefone
                          )}
                        </span>
                      </div>
                    </div>

                    <span className="shrink-0 text-xs font-semibold text-[var(--text-muted)]">
                      Selecionar
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ModalBase>

      <CadastroRapidoClienteModal
        aberto={ehAdministrador && modalCadastroRapidoAberto}
        onClose={() =>
          setModalCadastroRapidoAberto(false)
        }
        onClienteCadastrado={handleClienteCadastrado}
      />
    </>
  );
}