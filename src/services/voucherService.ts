import { api } from "./api";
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
    const { data } = await api.post<ApiResponse<VoucherAplicacao>>("/Vouchers/validar", { codigo, itens });
    return data.dados;
  },
};
