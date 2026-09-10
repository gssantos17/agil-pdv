export interface Fornecedor {
  id: number;
  nomeFantasia: string;
  razaoSocial: string;
  contatoVendedor: string | null;
  telefone: string | null;
  cnpj: string | null;
  criadoEm: string;
}

export interface CriarFornecedorRequest {
  nomeFantasia: string;
  razaoSocial: string;
  contatoVendedor?: string | null;
  telefone?: string | null;
  cnpj?: string | null;
}

export interface AtualizarFornecedorRequest {
  nomeFantasia: string;
  razaoSocial: string;
  contatoVendedor?: string | null;
  telefone?: string | null;
  cnpj?: string | null;
}