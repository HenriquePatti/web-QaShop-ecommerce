/** Grid responsivo padrão para listagens (produtos e categorias). */
export const PRODUCT_GRID_CLASS =
  "grid auto-rows-fr grid-cols-2 gap-2 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4";

/** Gap entre cards (Tailwind gap-4). */
export const PRODUCT_GRID_GAP_REM = 1;

/**
 * Largura de um card = mesma fração do grid (2 / 3 / 4 colunas, gap-4).
 * Usar em carrosséis para manter a mesma proporção das grades.
 */
export const CAROUSEL_ITEM_CLASS =
  "flex w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(25%-0.75rem)]";

/**
 * Imagem de categoria — quadrado em largura total do card.
 */
export const CATEGORY_LISTING_IMAGE_WRAP_CLASS = "w-full";

/** Shell visual compartilhado — cards de produto. */
export const PRODUCT_CARD_SHELL_CLASS =
  "flex h-full w-full flex-col items-stretch rounded-md border border-[#dddddd] bg-white p-2 sm:p-3";

/**
 * Coluna do card — largura total no mobile; no desktop mantém respiro lateral.
 */
export const PRODUCT_CARD_BODY_CLASS =
  "flex w-full max-w-full min-h-0 flex-1 flex-col";

/** Imagem dentro do body do card — ocupa 100% da coluna. */
export const PRODUCT_LISTING_IMAGE_WRAP_CLASS = "w-full";

/** Galeria PDP — quadrado em largura total da coluna. */
export const GALLERY_LISTING_IMAGE_WRAP_CLASS = "w-full";

/** Base visual: quadrado, cover, cantos arredondados, fundo para produtos claros. */
export const LISTING_IMAGE_WRAP_CLASS =
  "relative aspect-square overflow-hidden rounded-md border border-[#eaeded] bg-[#f7f8f8]";

/** Miniaturas fixas (carrinho, checkout, PDP sub-nav). */
export const THUMB_LISTING_IMAGE_WRAP_CLASS =
  "relative shrink-0 overflow-hidden rounded-md border border-[#eaeded] bg-[#f7f8f8]";

export const THUMB_IMAGE_SIZE_CLASS = {
  xs: "h-10 w-10",
  sm: "h-14 w-14",
  md: "h-20 w-20",
  lg: "h-32 w-32",
} as const;

export type ProductThumbSize = keyof typeof THUMB_IMAGE_SIZE_CLASS;

export const LISTING_IMAGE_CLASS = "object-cover";

export const LISTING_IMAGE_SIZES =
  "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw";

export const PRODUCT_CARD_IMAGE_CLASS = LISTING_IMAGE_CLASS;

export const PRODUCT_CARD_IMAGE_SIZES = LISTING_IMAGE_SIZES;

export const PRODUCT_CARD_TITLE_CLASS =
  "min-h-[2.5rem] text-sm font-medium leading-tight line-clamp-2";

export const PRODUCT_CARD_CATEGORY_CLASS =
  "mt-1 min-h-4 text-xs leading-4 text-[#565959] line-clamp-1";

export const PRODUCT_CARD_RATING_CLASS = "mt-1 min-h-4";

export const PRODUCT_CARD_FOOTER_CLASS = "mt-auto space-y-1 pt-2";

export const PRODUCT_CARD_STOCK_CLASS = "min-h-4 text-xs leading-4";

/** Botão "Adicionar ao carrinho" — visual padrão em todo o site. */
export const ADD_TO_CART_BUTTON_CLASS =
  "min-h-9 w-full rounded-full px-2 py-1.5 text-xs sm:text-sm font-medium whitespace-normal leading-tight";

/** Botão "Comprar agora" — par com o add-to-cart na buy-box. */
export const BUY_NOW_BUTTON_CLASS =
  "h-9 w-full rounded-full text-sm font-medium";

/** Altura mínima dos skeletons de produto (loading, com botão CTA). */
export const PRODUCT_CARD_SKELETON_CLASS =
  "min-h-[24rem] w-full rounded-md";

/** Skeleton de carrossel — mesma largura e altura dos cards reais. */
export const CAROUSEL_SKELETON_CLASS = `${PRODUCT_CARD_SKELETON_CLASS} shrink-0 w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(25%-0.75rem)]`;

/**
 * Itens por página nas grades paginadas.
 * 8 = 2 linhas × 4 colunas no desktop (layout cheio, sem linha pela metade).
 */
export const PRODUCT_PAGE_SIZE = 8;

/** Cross-sell no carrinho: 1 linha no desktop (4 colunas). */
export const CROSS_SELL_PAGE_SIZE = 4;
