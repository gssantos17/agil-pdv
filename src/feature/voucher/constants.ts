import { FormaPagamento } from "../../types";

export const formasPagamentoVoucher = [
  { id: FormaPagamento.Dinheiro, nome: "Dinheiro" },
  { id: FormaPagamento.Cheque, nome: "Cheque" },
  { id: FormaPagamento.CartaoCredito, nome: "Cartão de crédito" },
  { id: FormaPagamento.CartaoDebito, nome: "Cartão de débito" },
  { id: FormaPagamento.Crediario, nome: "Crediário" },
  { id: FormaPagamento.ValeAlimentacao, nome: "Vale alimentação" },
  { id: FormaPagamento.ValeRefeicao, nome: "Vale refeição" },
  { id: FormaPagamento.ValePresente, nome: "Vale presente" },
  { id: FormaPagamento.ValeCombustivel, nome: "Vale combustível" },
  { id: FormaPagamento.BoletoBancario, nome: "Boleto bancário" },
  { id: FormaPagamento.Pix, nome: "PIX" },
  { id: FormaPagamento.Outros, nome: "Outros" },
] as const;

export const nomeFormaPagamentoVoucher: Record<number, string> =
  Object.fromEntries(formasPagamentoVoucher.map(({ id, nome }) => [id, nome]));
