import { api } from "./api";
import { obterMensagemErroApi } from "../utils/api-error";
import type { ApiResponse, ItemValidacaoVoucher, Voucher, VoucherAplicacao, VoucherRequest } from "../types";

export const voucherService = {
  async listar(): Promise<Voucher[]> {
    const { data } = await api.get<ApiResponse<Voucher[]>>("/Vouchers");
    return data.dados;
  },
  async criar(request: VoucherRequest): Promise<Voucher> {
    const { data } = await api.post<ApiResponse<Voucher>>("/Vouchers", request);
    return data.dados;
  },
  async atualizar(id: number, request: VoucherRequest): Promise<void> {
    await api.put(`/Vouchers/${id}`, request);
  },
  async validar(codigo: string, itens: ItemValidacaoVoucher[]): Promise<VoucherAplicacao> {
    try {
      const { data } = await api.post<ApiResponse<VoucherAplicacao>>("/Vouchers/validar", { codigo, itens });
      return data.dados;
    } catch (error) {
      throw new Error(
        obterMensagemErroApi(error, "Não foi possível validar o voucher."),
        { cause: error },
      );
    }
  },
};
