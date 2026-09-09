import { LoaderCircle, ReceiptText, Search, X } from "lucide-react";

import { type FormEvent, useEffect, useRef, useState } from "react";

import { ModalBase } from "../../../components/ModalBase";
import { financeiroService } from "../../../services/financeiroService";

import type { ContaPagar, CriarContaPagarRequest, Fornecedor } from "../../../types";
import { OrigemPagamento } from "../../../types";

interface NovaContaPagarModalProps {
  aberto: boolean;
  fornecedores: Fornecedor[];
  onClose: () => void;
  onContaCriada: (conta: ContaPagar) => void;
}

const parsearValor = (valor: string) => Number(String(valor).replace(/\./g, "").replace(",", "."));

export function NovaContaPagarModal({
  aberto,
  fornecedores,
  onClose,
  onContaCriada,
}: NovaContaPagarModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fornecedorId, setFornecedorId] = useState("");
  const [termoBuscaFornecedor, setTermoBuscaFornecedor] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [origemPagamento, setOrigemPagamento] = useState(String(OrigemPagamento.Caixa));
  const [dataVencimento, setDataVencimento] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const fornecedoresFiltrados = fornecedores.filter((fornecedor) => {
    const termo = termoBuscaFornecedor.trim().toLowerCase();

    if (!termo) {
      return true;
    }

    return [fornecedor.nomeFantasia, fornecedor.razaoSocial, fornecedor.cnpj, fornecedor.telefone]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(termo));
  }).slice(0, 8);

  const fornecedorSelecionado = fornecedores.find((fornecedor) => String(fornecedor.id) === fornecedorId) ?? null;

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setErro(null);

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  function resetar() {
    setFornecedorId("");
    setTermoBuscaFornecedor("");
    setDescricao("");
    setValor("");
    setOrigemPagamento(String(OrigemPagamento.Caixa));
    setDataVencimento(new Date().toISOString().slice(0, 10));
    setErro(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const fornecedorSelecionado = Number(fornecedorId);
    const valorNumerico = Number.parseFloat(String(parsearValor(valor)));

    if (!fornecedorSelecionado) {
      setErro("Selecione um fornecedor.");
      return;
    }

    if (!descricao.trim()) {
      setErro("Informe a descrição da conta a pagar.");
      return;
    }

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErro("Informe um valor válido maior que zero.");
      return;
    }

    try {
      setLoading(true);
      setErro(null);

      const conta = await financeiroService.criarContaPagar({
        fornecedorId: fornecedorSelecionado,
        descricao: descricao.trim(),
        valor: valorNumerico,
        dataVencimento: new Date(`${dataVencimento}T00:00:00`).toISOString(),
        origemPagamento: Number(origemPagamento),
      } satisfies CriarContaPagarRequest);

      resetar();
      onContaCriada(conta);
      onClose();
    } catch (error) {
      console.error("Erro ao criar conta a pagar:", error);
      setErro(error instanceof Error && error.message ? error.message : "Não foi possível criar a conta a pagar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={() => {
        if (!loading) {
          resetar();
          onClose();
        }
      }}
      bloqueado={loading}
      largura="lg"
      titulo="Nova conta a pagar"
      descricao="Cadastre uma despesa ou obrigação com fornecedor para acompanhar o pagamento."
      icon={ReceiptText}
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              resetar();
              onClose();
            }}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-nova-conta-pagar"
            disabled={loading}
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && <LoaderCircle size={17} className="animate-spin" />}
            {loading ? "Salvando..." : "Salvar conta"}
          </button>
        </>
      }
    >
      <form id="form-nova-conta-pagar" onSubmit={handleSubmit} className="space-y-5">
        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
            {erro}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Fornecedor</label>

            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                ref={inputRef}
                type="search"
                value={fornecedorSelecionado ? fornecedorSelecionado.nomeFantasia : termoBuscaFornecedor}
                onChange={(event) => {
                  const valor = event.target.value;
                  setTermoBuscaFornecedor(valor);
                  if (!valor.trim()) {
                    setFornecedorId("");
                  }
                }}
                placeholder="Buscar fornecedor"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
              />

              {fornecedorSelecionado && (
                <button
                  type="button"
                  onClick={() => {
                    setFornecedorId("");
                    setTermoBuscaFornecedor("");
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition hover:text-[var(--text-strong)]"
                  aria-label="Limpar fornecedor"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {fornecedoresFiltrados.length > 0 && (
              <div className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)]">
                {fornecedoresFiltrados.map((fornecedor) => (
                  <button
                    key={fornecedor.id}
                    type="button"
                    onClick={() => {
                      setFornecedorId(String(fornecedor.id));
                      setTermoBuscaFornecedor(fornecedor.nomeFantasia);
                    }}
                    className={[
                      "flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm transition",
                      fornecedorSelecionado?.id === fornecedor.id
                        ? "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900"
                        : "text-[var(--text-strong)] hover:bg-[var(--surface)]",
                    ].join(" ")}
                  >
                    <span>{fornecedor.nomeFantasia}</span>
                    <span className="text-[10px] uppercase tracking-wide opacity-75">
                      {fornecedor.razaoSocial}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Descrição</label>
            <input
              type="text"
              value={descricao}
              onChange={(event) => setDescricao(event.target.value)}
              placeholder="Ex.: Compra de mercadoria"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Valor</label>
            <input
              type="text"
              inputMode="decimal"
              value={valor}
              onChange={(event) => setValor(event.target.value)}
              placeholder="R$ 0,00"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Origem do pagamento</label>
            <select
              value={origemPagamento}
              onChange={(event) => setOrigemPagamento(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            >
              <option value={String(OrigemPagamento.Caixa)}>Caixa</option>
              <option value={String(OrigemPagamento.Banco)}>Banco</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-[var(--text-strong)]">Vencimento</label>
            <input
              type="date"
              value={dataVencimento}
              onChange={(event) => setDataVencimento(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10"
            />
          </div>
        </div>
      </form>
    </ModalBase>
  );
}
