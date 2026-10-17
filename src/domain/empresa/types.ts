export interface ConfiguracaoEmpresa {
  nomeAplicacao: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  telefone: string;
  email: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  mensagemRodape: string;
  logoUrl: string | null;
  atualizadoEm: string | null;
}

export type AtualizarConfiguracaoEmpresa = Omit<
  ConfiguracaoEmpresa,
  "logoUrl" | "atualizadoEm"
>;
