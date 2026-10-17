import { FormaPagamento } from "../../types";

export const formasPagamentoComAjuste = [
  { id: FormaPagamento.Dinheiro, nome: "Dinheiro" },
  { id: FormaPagamento.Cheque, nome: "Cheque" },
  { id: FormaPagamento.CartaoCredito, nome: "Cartão de crédito" },
  { id: FormaPagamento.CartaoDebito, nome: "Cartão de débito" },
  { id: FormaPagamento.Crediario, nome: "Crediário" },
  { id: FormaPagamento.ValeAlimentacao, nome: "Vale-alimentação" },
  { id: FormaPagamento.ValeRefeicao, nome: "Vale-refeição" },
  { id: FormaPagamento.ValePresente, nome: "Vale-presente" },
  { id: FormaPagamento.ValeCombustivel, nome: "Vale-combustível" },
  { id: FormaPagamento.BoletoBancario, nome: "Boleto bancário" },
  { id: FormaPagamento.Pix, nome: "PIX" },
  { id: FormaPagamento.Outros, nome: "Outros" },
];

export const nomeFormaPagamentoRegra = Object.fromEntries(
  formasPagamentoComAjuste.map(({ id, nome }) => [id, nome]),
) as Record<number, string>;
