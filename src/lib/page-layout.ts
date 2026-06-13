/** Largura máxima padrão do site (header, footer e páginas de conteúdo). */
export const SITE_MAX_WIDTH_CLASS = "max-w-[1280px]";

/** Container principal de páginas. */
export const PAGE_CONTAINER_CLASS = `mx-auto ${SITE_MAX_WIDTH_CLASS} px-3 py-4`;

/** Painel branco com borda (cards de seção). */
export const PAGE_PANEL_CLASS =
  "bg-white border border-[#dddddd] rounded-md p-4";

/** Grid conteúdo + sidebar fixa (carrinho, pós-adicionar, etc.). */
export const PAGE_GRID_WITH_SIDEBAR_CLASS =
  "grid min-w-0 grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_280px]";

/** Offset do header para sticky sidebars e drawers (ver --site-header-offset em globals.css). */
export const SITE_STICKY_TOP_CLASS = "top-[var(--site-header-offset)]";

/** Sidebar direita — resumo do pedido; altura só do conteúdo, sem esticar na linha do grid. */
export const PAGE_SIDEBAR_CLASS = `bg-white border border-[#dddddd] rounded-md p-3 h-fit w-full self-start space-y-2.5 sticky ${SITE_STICKY_TOP_CLASS} shrink-0 lg:w-[280px]`;

/** Título de seção principal (ex.: Carrinho, Produtos). */
export const PAGE_SECTION_TITLE_CLASS = "text-lg font-bold text-[#0f1111]";

/** Título de carrossel / cross-sell. */
export const CAROUSEL_SECTION_TITLE_CLASS =
  "text-sm font-bold text-[#0f1111]";

/** Altura e contorno uniformes dos controles do header (hover). */
export const HEADER_CONTROL_HEIGHT_CLASS = "h-12";
export const HEADER_CONTROL_BOX_CLASS = `${HEADER_CONTROL_HEIGHT_CLASS} px-2 rounded-sm border border-transparent hover:border-white transition-colors shrink-0`;
export const HEADER_CONTROL_ROW_CLASS = `${HEADER_CONTROL_BOX_CLASS} inline-flex items-center gap-1`;
export const HEADER_CONTROL_COL_CLASS = `${HEADER_CONTROL_BOX_CLASS} inline-flex flex-col justify-center leading-tight gap-0.5`;
