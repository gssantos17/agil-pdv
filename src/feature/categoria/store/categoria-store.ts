    import { create } from "zustand";

import { categoriaService } from "../../../services/categoriaService";

import type { Categoria } from "../../../types";

interface CategoriaState {
  categorias: Categoria[];
  loading: boolean;
  carregado: boolean;

  carregarCategorias: () => Promise<void>;
  salvarCategoria: (categoria: Categoria) => void;
  atualizarCategoria: (categoria: Categoria) => void;
  removerCategoria: (id: number) => void;
  limpar: () => void;
}

export const useCategoriaStore = create<CategoriaState>(
  (set, get) => ({
    categorias: [],
    loading: false,
    carregado: false,

    async carregarCategorias() {
      if (get().carregado || get().loading) {
        return;
      }

      set({ loading: true });

      try {
        const categorias = await categoriaService.listar();

        set({
          categorias,
          carregado: true,
        });
      } finally {
        set({ loading: false });
      }
    },

    salvarCategoria(categoria) {
      set((state) => ({
        categorias: [...state.categorias, categoria].sort((a, b) => a.descricao.localeCompare(b.descricao)),
        carregado: true,
      }));
    },

    atualizarCategoria(categoria) {
      set((state) => ({
        categorias: state.categorias
          .map((item) => item.id === categoria.id ? categoria : item)
          .sort((a, b) => a.descricao.localeCompare(b.descricao)),
        carregado: true,
      }));
    },

    removerCategoria(id) {
      set((state) => ({ categorias: state.categorias.filter((item) => item.id !== id) }));
    },

    limpar() {
      set({
        categorias: [],
        loading: false,
        carregado: false,
      });
    },
  })
);
