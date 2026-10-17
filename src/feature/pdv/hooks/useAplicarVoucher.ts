import { useCallback, useState } from "react";
import { toast } from "sonner";

import { voucherService } from "../../../services/voucherService";
import { usePdvStore } from "../store/pdv-store";

export function useAplicarVoucher() {
  const itens = usePdvStore((state) => state.itens);
  const definirVoucher = usePdvStore((state) => state.definirVoucher);
  const [validando, setValidando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const aplicar = useCallback(async (codigo: string): Promise<boolean> => {
    setErro(null);
    setValidando(true);

    try {
      const voucher = await voucherService.validar(
        codigo,
        itens.map(({ produtoId, quantidade }) => ({ produtoId, quantidade })),
      );
      definirVoucher(voucher);
      return true;
    } catch (error) {
      const mensagem =
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível aplicar o voucher.";
      setErro(mensagem);
      toast.error("Não foi possível aplicar o voucher.", {
        description: mensagem,
      });
      return false;
    } finally {
      setValidando(false);
    }
  }, [definirVoucher, itens]);

  const limparErro = useCallback(() => setErro(null), []);

  return { aplicar, validando, erro, limparErro };
}
