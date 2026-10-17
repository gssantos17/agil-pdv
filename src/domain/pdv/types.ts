import { UnidadeMedida } from "../../types";

export interface ItemPdv {
  produtoId: number;
  categoriaId?: number;
  nome: string;
  codigoBarras: string | null;
  precoUnitario: number;
  precoUnitarioOriginal?: number;
  percentualDescontoPromocional?: number | null;
  unidadeMedida: UnidadeMedida;
  quantidade: number;
  estoqueDisponivel: number;
}
