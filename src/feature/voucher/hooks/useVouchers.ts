import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { categoriaService } from "../../../services/categoriaService";
import { voucherService } from "../../../services/voucherService";
import type { Categoria, Voucher, VoucherRequest } from "../../../types";

export interface VoucherFormValues {
  codigo: string;
  categoriaId: number;
  percentual: number;
  validoDe: string;
  validoAte: string;
  limiteUsos: string;
  ativo: boolean;
  formasPagamento: number[];
}

const formVazio: VoucherFormValues = {
  codigo: "",
  categoriaId: 0,
  percentual: 10,
  validoDe: "",
  validoAte: "",
  limiteUsos: "",
  ativo: true,
  formasPagamento: [],
};

function paraDataLocal(valor: string | null): string {
  return valor ? new Date(valor).toISOString().slice(0, 16) : "";
}

export function useVouchers() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [formulario, setFormulario] = useState(formVazio);
  const [voucherEditando, setVoucherEditando] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const [lista, listaCategorias] = await Promise.all([
      voucherService.listar(),
      categoriaService.listar(),
    ]);
    setVouchers(lista);
    setCategorias(listaCategorias);
  }, []);

  useEffect(() => {
    void carregar()
      .catch(() => toast.error("Não foi possível carregar vouchers e categorias."))
      .finally(() => setCarregando(false));
  }, [carregar]);

  function editar(voucher: Voucher) {
    setVoucherEditando(voucher.id);
    setFormulario({
      codigo: voucher.codigo,
      categoriaId: voucher.categoriaId,
      percentual: voucher.percentual,
      validoDe: paraDataLocal(voucher.validoDe),
      validoAte: paraDataLocal(voucher.validoAte),
      limiteUsos: voucher.limiteUsos?.toString() ?? "",
      ativo: voucher.ativo,
      formasPagamento: [...voucher.formasPagamento],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limparFormulario() {
    setVoucherEditando(null);
    setFormulario(formVazio);
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);

    const request: VoucherRequest = {
      codigo: formulario.codigo.trim(),
      categoriaId: Number(formulario.categoriaId),
      percentual: Number(formulario.percentual),
      validoDe: formulario.validoDe
        ? new Date(formulario.validoDe).toISOString()
        : null,
      validoAte: formulario.validoAte
        ? new Date(formulario.validoAte).toISOString()
        : null,
      limiteUsos: formulario.limiteUsos.trim()
        ? Number(formulario.limiteUsos)
        : null,
      ativo: formulario.ativo,
      formasPagamento: formulario.formasPagamento as VoucherRequest["formasPagamento"],
    };

    try {
      if (voucherEditando) {
        await voucherService.atualizar(voucherEditando, request);
      } else {
        await voucherService.criar(request);
      }

      toast.success(voucherEditando ? "Voucher atualizado." : "Voucher cadastrado.");
      limparFormulario();
      await carregar();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar o voucher.");
    } finally {
      setSalvando(false);
    }
  }

  return {
    vouchers,
    categorias,
    formulario,
    setFormulario,
    voucherEditando,
    salvando,
    carregando,
    editar,
    limparFormulario,
    salvar,
  };
}
