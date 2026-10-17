import {
  AlertCircle,
  Building2,
  ImagePlus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

import { configuracaoEmpresaService } from "../../services/configuracaoEmpresaService";
import { obterUrlRecursoApi } from "../../services/api";
import type {
  AtualizarConfiguracaoEmpresa,
  ConfiguracaoEmpresa,
} from "../../domain/empresa/types";

const configuracaoInicial: AtualizarConfiguracaoEmpresa = {
  nomeAplicacao: "Ágil PDV",
  razaoSocial: "",
  nomeFantasia: "",
  cnpj: "",
  telefone: "",
  email: "",
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  uf: "",
  mensagemRodape: "Obrigado e volte sempre!",
};

const camposTexto: {
  chave: keyof AtualizarConfiguracaoEmpresa;
  rotulo: string;
  maxLength: number;
  tipo?: string;
}[] = [
  { chave: "nomeAplicacao", rotulo: "Nome da aplicação", maxLength: 80 },
  { chave: "razaoSocial", rotulo: "Razão social", maxLength: 150 },
  { chave: "nomeFantasia", rotulo: "Nome fantasia", maxLength: 150 },
  { chave: "cnpj", rotulo: "CNPJ", maxLength: 18 },
  { chave: "telefone", rotulo: "Telefone", maxLength: 20 },
  { chave: "email", rotulo: "E-mail", maxLength: 150, tipo: "email" },
  { chave: "cep", rotulo: "CEP", maxLength: 9 },
  { chave: "logradouro", rotulo: "Logradouro", maxLength: 150 },
  { chave: "numero", rotulo: "Número", maxLength: 20 },
  { chave: "complemento", rotulo: "Complemento", maxLength: 100 },
  { chave: "bairro", rotulo: "Bairro", maxLength: 100 },
  { chave: "cidade", rotulo: "Cidade", maxLength: 100 },
  { chave: "uf", rotulo: "UF", maxLength: 2 },
  { chave: "mensagemRodape", rotulo: "Mensagem do comprovante", maxLength: 160 },
];

export function ConfiguracoesEmpresaPage() {
  const [formulario, setFormulario] =
    useState<AtualizarConfiguracaoEmpresa>(configuracaoInicial);
  const [configuracao, setConfiguracao] =
    useState<ConfiguracaoEmpresa | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(false);
  const [tentativaCarregamento, setTentativaCarregamento] =
    useState(0);
  const [salvando, setSalvando] = useState(false);
  const [processandoLogo, setProcessandoLogo] = useState(false);

  useEffect(() => {
    let ativo = true;

    configuracaoEmpresaService
      .obter()
      .then((dados) => {
        if (!ativo) return;
        setConfiguracao(dados);
        setFormulario({
          nomeAplicacao: dados.nomeAplicacao,
          razaoSocial: dados.razaoSocial,
          nomeFantasia: dados.nomeFantasia,
          cnpj: dados.cnpj,
          telefone: dados.telefone,
          email: dados.email,
          cep: dados.cep,
          logradouro: dados.logradouro,
          numero: dados.numero,
          complemento: dados.complemento,
          bairro: dados.bairro,
          cidade: dados.cidade,
          uf: dados.uf,
          mensagemRodape: dados.mensagemRodape,
        });
      })
      .catch((error: unknown) => {
        console.error("Erro ao carregar configurações da empresa:", error);
        if (!ativo) return;
        setErroCarregamento(true);
        toast.error("Não foi possível carregar as configurações da empresa.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [tentativaCarregamento]);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSalvando(true);
    try {
      const atualizado = await configuracaoEmpresaService.atualizar(formulario);
      setConfiguracao(atualizado);
      toast.success("Configurações da empresa salvas.");
    } catch (error) {
      console.error("Erro ao salvar configurações da empresa:", error);
      toast.error("Não foi possível salvar as configurações da empresa.");
    } finally {
      setSalvando(false);
    }
  }

  async function enviarLogo(arquivo?: File) {
    if (!arquivo) return;
    if (arquivo.size > 2 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 2 MB.");
      return;
    }

    setProcessandoLogo(true);
    try {
      const atualizado = await configuracaoEmpresaService.atualizarLogo(arquivo);
      setConfiguracao(atualizado);
      toast.success("Logo atualizada.");
    } catch (error) {
      console.error("Erro ao enviar logo:", error);
      toast.error("Não foi possível enviar a logo.");
    } finally {
      setProcessandoLogo(false);
    }
  }

  async function removerLogo() {
    setProcessandoLogo(true);
    try {
      const atualizado = await configuracaoEmpresaService.removerLogo();
      setConfiguracao(atualizado);
      toast.success("Logo removida.");
    } catch (error) {
      console.error("Erro ao remover logo:", error);
      toast.error("Não foi possível remover a logo.");
    } finally {
      setProcessandoLogo(false);
    }
  }

  function atualizarCampo(
    chave: keyof AtualizarConfiguracaoEmpresa,
    valor: string
  ) {
    setFormulario((atual) => ({ ...atual, [chave]: valor }));
  }

  if (carregando) {
    return (
      <div className="flex min-h-60 items-center justify-center text-sm text-[var(--text-muted)]">
        Carregando configurações...
      </div>
    );
  }

  if (erroCarregamento || !configuracao) {
    return (
      <div className="mx-auto flex min-h-60 w-full max-w-2xl items-center justify-center px-4 py-8">
        <section
          role="alert"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-sm)]"
        >
          <AlertCircle
            aria-hidden="true"
            className="mx-auto text-[var(--danger)]"
            size={30}
          />
          <h1 className="mt-3 text-lg font-semibold text-[var(--text-strong)]">
            Não foi possível carregar as configurações
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Verifique sua conexão e tente novamente. O formulário ficará
            disponível após carregar os dados atuais da empresa.
          </p>
          <button
            type="button"
            onClick={() => {
              setCarregando(true);
              setErroCarregamento(false);
              setTentativaCarregamento((atual) => atual + 1);
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-strong)]">
            <Building2 size={21} />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-strong)]">
              Configurações da empresa
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Identidade da aplicação e informações impressas nos comprovantes.
            </p>
          </div>
        </div>
      </header>

      <section className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
        <h2 className="text-base font-semibold text-[var(--text-strong)]">
          Identidade visual
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]">
            {configuracao?.logoUrl ? (
              <img
                src={obterUrlRecursoApi(configuracao.logoUrl)}
                alt="Logo da empresa"
                className="h-full w-full object-contain"
              />
            ) : (
              <ImagePlus className="text-[var(--text-muted)]" size={28} />
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100">
              <ImagePlus size={17} />
              {processandoLogo ? "Enviando..." : "Selecionar logo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                disabled={processandoLogo}
                onChange={(event) => {
                  void enviarLogo(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            {configuracao?.logoUrl && (
              <button
                type="button"
                onClick={() => void removerLogo()}
                disabled={processandoLogo}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                <Trash2 size={16} />
                Remover
              </button>
            )}
          </div>
          <p className="w-full text-xs text-[var(--text-muted)]">
            PNG, JPEG ou WEBP, até 2 MB. A logo é usada no cabeçalho do sistema e nos comprovantes em PDF.
          </p>
        </div>
      </section>

      <form
        onSubmit={(event) => void salvar(event)}
        className="space-y-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]"
      >
        <section>
          <h2 className="text-base font-semibold text-[var(--text-strong)]">
            Dados da empresa
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {camposTexto.slice(0, 6).map((campo) => (
              <CampoTexto
                key={campo.chave}
                campo={campo}
                valor={formulario[campo.chave]}
                aoAlterar={atualizarCampo}
              />
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border)] pt-5">
          <h2 className="text-base font-semibold text-[var(--text-strong)]">
            Endereço
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {camposTexto.slice(6, 13).map((campo) => (
              <CampoTexto
                key={campo.chave}
                campo={campo}
                valor={formulario[campo.chave]}
                aoAlterar={atualizarCampo}
              />
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border)] pt-5">
          <h2 className="text-base font-semibold text-[var(--text-strong)]">
            Comprovante
          </h2>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <div>
            <CampoTexto
              campo={camposTexto[13]}
              valor={formulario.mensagemRodape}
              aoAlterar={atualizarCampo}
            />
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              A alteração será aplicada aos próximos comprovantes.
            </p>
            </div>
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-white p-5 text-center text-slate-900 shadow-sm">
              {configuracao?.logoUrl && (
                <img
                  src={obterUrlRecursoApi(configuracao.logoUrl)}
                  alt=""
                  className="mx-auto mb-3 max-h-16 max-w-40 object-contain"
                />
              )}
              <strong className="block text-lg">{formulario.nomeAplicacao || "Nome da aplicação"}</strong>
              {(formulario.nomeFantasia || formulario.razaoSocial) && (
                <span className="mt-1 block text-sm">
                  {formulario.nomeFantasia || formulario.razaoSocial}
                </span>
              )}
              {formulario.cnpj && (
                <span className="mt-1 block text-xs">CNPJ: {formulario.cnpj}</span>
              )}
              {(formulario.telefone || formulario.email) && (
                <span className="mt-1 block text-xs">
                  {[formulario.telefone, formulario.email].filter(Boolean).join(" · ")}
                </span>
              )}
              <div className="my-3 border-t border-dashed border-slate-400" />
              <span className="block text-xs">Comprovante de venda</span>
              <span className="mt-2 block text-sm font-medium">
                {formulario.mensagemRodape || "Mensagem de rodapé"}
              </span>
            </div>
          </div>
        </section>

        <div className="flex justify-end border-t border-[var(--border)] pt-5">
          <button
            type="submit"
            disabled={salvando}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <Save size={17} />
            {salvando ? "Salvando..." : "Salvar configurações"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CampoTexto({
  campo,
  valor,
  aoAlterar,
}: {
  campo: (typeof camposTexto)[number];
  valor: string;
  aoAlterar: (chave: keyof AtualizarConfiguracaoEmpresa, valor: string) => void;
}) {
  return (
    <label className="block text-sm font-medium text-[var(--text)]">
      {campo.rotulo}
      <input
        type={campo.tipo ?? "text"}
        value={valor}
        maxLength={campo.maxLength}
        required={campo.chave === "nomeAplicacao"}
        onChange={(event) => aoAlterar(campo.chave, event.target.value)}
        className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--text-strong)] focus:border-[var(--border-strong)] focus:outline-none focus:ring-4 focus:ring-slate-500/10"
      />
    </label>
  );
}
