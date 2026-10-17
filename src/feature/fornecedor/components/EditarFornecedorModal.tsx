import {
  Building2,
  LoaderCircle,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { ModalBase } from "../../../components/ModalBase";
import { fornecedorService } from "../../../services/fornecedorService";

import type { Fornecedor } from "../../../types";

interface EditarFornecedorModalProps {
  aberto: boolean;
  fornecedor: Fornecedor | null;
  onClose: () => void;
  onFornecedorAtualizado: (fornecedor: Fornecedor) => void;
}

const limparCnpj = (valor: string) =>
  valor.replace(/\D/g, "").slice(0, 14);

const formatarCnpj = (valor: string) => {
  const apenasDigitos = limparCnpj(valor);

  if (apenasDigitos.length <= 2) {
    return apenasDigitos;
  }

  if (apenasDigitos.length <= 5) {
    return `${apenasDigitos.slice(0, 2)}.${apenasDigitos.slice(2)}`;
  }

  if (apenasDigitos.length <= 8) {
    return `${apenasDigitos.slice(0, 2)}.${apenasDigitos.slice(2, 5)}.${apenasDigitos.slice(5)}`;
  }

  if (apenasDigitos.length <= 12) {
    return `${apenasDigitos.slice(0, 2)}.${apenasDigitos.slice(2, 5)}.${apenasDigitos.slice(5, 8)}/${apenasDigitos.slice(8)}`;
  }

  return `${apenasDigitos.slice(0, 2)}.${apenasDigitos.slice(2, 5)}.${apenasDigitos.slice(5, 8)}/${apenasDigitos.slice(8, 12)}-${apenasDigitos.slice(12)}`;
};

export function EditarFornecedorModal({
  aberto,
  fornecedor,
  onClose,
  onFornecedorAtualizado,
}: EditarFornecedorModalProps) {
  const nomeFantasiaInputRef = useRef<HTMLInputElement>(null);

  const [nomeFantasia, setNomeFantasia] = useState("");
  const [razaoSocial, setRazaoSocial] = useState("");
  const [contatoVendedor, setContatoVendedor] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cnpj, setCnpj] = useState("");

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [previousProps, setPreviousProps] = useState({
    aberto: false,
    fornecedor: null as Fornecedor | null,
  });

  if (
    previousProps.aberto !== aberto ||
    (aberto && previousProps.fornecedor !== fornecedor)
  ) {
    setPreviousProps({ aberto, fornecedor });

    if (aberto && fornecedor) {
      setNomeFantasia(fornecedor.nomeFantasia ?? "");
      setRazaoSocial(fornecedor.razaoSocial ?? "");
      setContatoVendedor(fornecedor.contatoVendedor ?? "");
      setTelefone(fornecedor.telefone ?? "");
      setCnpj(fornecedor.cnpj ? formatarCnpj(fornecedor.cnpj) : "");
      setErro(null);
    }
  }

  useEffect(() => {
    if (!aberto || !fornecedor) {
      return;
    }

    const timeout = window.setTimeout(() => {
      nomeFantasiaInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto, fornecedor]);

  function handleClose() {
    if (loading) {
      return;
    }

    setErro(null);
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!fornecedor) {
      return;
    }

    const nomeNormalizado = nomeFantasia.trim();
    const razaoNormalizada = razaoSocial.trim();
    const cnpjNormalizado = limparCnpj(cnpj);

    if (!nomeNormalizado) {
      setErro("Informe o nome fantasia do fornecedor.");
      nomeFantasiaInputRef.current?.focus();
      return;
    }

    if (!razaoNormalizada) {
      setErro("Informe a razão social do fornecedor.");
      return;
    }

    if (cnpjNormalizado && cnpjNormalizado.length !== 14) {
      setErro("O CNPJ informado deve conter 14 dígitos.");
      return;
    }

    setErro(null);
    setLoading(true);

    try {
      await fornecedorService.atualizar(fornecedor.id, {
        nomeFantasia: nomeNormalizado,
        razaoSocial: razaoNormalizada,
        contatoVendedor: contatoVendedor.trim() || null,
        telefone: telefone.trim() || null,
        cnpj: cnpjNormalizado || null,
      });

      onFornecedorAtualizado({
        ...fornecedor,
        nomeFantasia: nomeNormalizado,
        razaoSocial: razaoNormalizada,
        contatoVendedor: contatoVendedor.trim() || null,
        telefone: telefone.trim() || null,
        cnpj: cnpjNormalizado || null,
      });

      onClose();
    } catch (error) {
      console.error("Erro ao atualizar fornecedor:", error);
      setErro(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível atualizar o fornecedor."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!fornecedor) {
    return null;
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="lg"
      titulo="Editar fornecedor"
      descricao="Atualize os dados cadastrais do fornecedor."
      icon={Building2}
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
            form="form-edicao-fornecedor"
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
        id="form-edicao-fornecedor"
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
            <label
              htmlFor="nomeFantasiaFornecedorEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Nome fantasia
            </label>

            <input
              ref={nomeFantasiaInputRef}
              id="nomeFantasiaFornecedorEditar"
              type="text"
              value={nomeFantasia}
              onChange={(event) => setNomeFantasia(event.target.value)}
              placeholder="Ex: Distribuidora Norte"
              maxLength={150}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="razaoSocialFornecedorEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Razão social
            </label>

            <input
              id="razaoSocialFornecedorEditar"
              type="text"
              value={razaoSocial}
              onChange={(event) => setRazaoSocial(event.target.value)}
              placeholder="Nome empresarial completo"
              maxLength={200}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="contatoVendedorFornecedorEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Contato do vendedor
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="contatoVendedorFornecedorEditar"
              type="text"
              value={contatoVendedor}
              onChange={(event) => setContatoVendedor(event.target.value)}
              placeholder="Nome do responsável"
              maxLength={150}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="telefoneFornecedorEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Telefone
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="telefoneFornecedorEditar"
              type="tel"
              value={telefone}
              onChange={(event) => setTelefone(event.target.value)}
              placeholder="(11) 99999-9999"
              maxLength={20}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="cnpjFornecedorEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              CNPJ
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="cnpjFornecedorEditar"
              type="text"
              value={cnpj}
              onChange={(event) => setCnpj(formatarCnpj(event.target.value))}
              placeholder="00.000.000/0000-00"
              maxLength={18}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>
      </form>
    </ModalBase>
  );
}
