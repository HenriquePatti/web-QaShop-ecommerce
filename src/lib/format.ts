/**
 * Devolve `singular` quando `count === 1` e `plural` caso contrário.
 * Use para evitar formas feias como "1 produto(s)" ou "1 item(ns)".
 *
 *   pluralize(1, "item", "itens") === "item"
 *   pluralize(3, "item", "itens") === "itens"
 *
 * Para incluir o número junto, use {@link pluralizeWithCount}.
 */
export function pluralize(
  count: number,
  singular: string,
  plural: string,
): string {
  return count === 1 ? singular : plural;
}

/**
 * Formato "N substantivo" já com o número. Útil em listagens:
 *
 *   pluralizeWithCount(0, "produto", "produtos") === "0 produtos"
 *   pluralizeWithCount(1, "produto", "produtos") === "1 produto"
 *   pluralizeWithCount(7, "produto", "produtos") === "7 produtos"
 */
export function pluralizeWithCount(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${pluralize(count, singular, plural)}`;
}

/**
 * Formata um valor numérico em Reais "R$ 149,90".
 */
export function formatBRL(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "R$ —";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Quebra o preço em parte inteira e centavos para o estilo Amazon
 * "R$ 149,90" → { whole: "149", cents: "90" }
 */
export function splitPrice(value: number): { whole: string; cents: string } {
  const cents = Math.round((value % 1) * 100)
    .toString()
    .padStart(2, "0");
  const whole = Math.floor(value).toLocaleString("pt-BR");
  return { whole, cents };
}

export function formatDate(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Forma mínima esperada por {@link productImage}. Aceita o `Product` completo
 * vindo da API ou qualquer objeto com `slug` (e opcionalmente `imageUrl`).
 */
export interface ProductImageSource {
  slug: string;
  imageUrl?: string | null;
}

/**
 * Resolve a URL da imagem de um produto.
 *
 * Quando o produto tem `imageUrl` cadastrado (ex.: Unsplash via seed),
 * usamos essa URL como fonte autoritativa. Caso contrário, voltamos para
 * um placeholder determinístico baseado no `slug` (picsum.photos), que
 * sempre devolve uma imagem reproduzível por slug — útil para QA.
 *
 * Aceita tanto o objeto produto inteiro quanto apenas o slug (compat. legado).
 *
 *   productImage(product)              // imageUrl ?? picsum(slug)
 *   productImage(product, 200)         // mesmo, com size=200 no fallback
 *   productImage("foo")                // picsum("foo", 400)
 */
export function productImage(
  source: ProductImageSource,
  size?: number,
  variant?: string,
): string;
export function productImage(slug: string, size?: number, variant?: string): string;
export function productImage(
  source: ProductImageSource | string,
  size = 400,
  variant = "",
): string {
  if (typeof source === "object" && source !== null) {
    if (source.imageUrl) return source.imageUrl;
    return picsumPlaceholder(source.slug, size, variant);
  }
  return picsumPlaceholder(source, size, variant);
}

function picsumPlaceholder(slug: string, size: number, variant: string): string {
  return `https://picsum.photos/seed/${encodeURIComponent(slug + variant)}/${size}/${size}`;
}
