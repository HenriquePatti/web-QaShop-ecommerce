import type { ProductListParams } from "@/hooks/use-products";

/** Carrossel "Mais vendidos" — eletrônicos por preço (maior primeiro). */
export const HOME_BESTSELLERS_PARAMS: Omit<
  ProductListParams,
  "page" | "pageSize"
> = {
  category: "eletronicos",
  sort: "-price",
};

/** Carrossel "Recomendados" — itens de casa e cozinha, mais recentes primeiro. */
export const HOME_RECOMMENDED_PARAMS: Omit<
  ProductListParams,
  "page" | "pageSize"
> = {
  category: "casa-e-cozinha",
  sort: "-createdAt",
};

/** Grade "Produtos" — demais categorias (sem repetir os carrosséis acima). */
export const HOME_CATALOG_CATEGORIES = ["livros", "vestuario"] as const;
