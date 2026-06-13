/**
 * Mocks visuais determinísticos para o front (preço cheio, social proof,
 * selos de oferta). Tudo deriva do `slug` do produto, então o mesmo
 * produto sempre exibe os mesmos números — mesmo entre reloads — e os
 * testes E2E ficam estáveis.
 *
 * Avaliações (`avgRating`, `reviewsCount`) NÃO são mockadas: vêm da API.
 * Se a API retorna 0/null, a UI exibe "Sem avaliações ainda" nos cards
 * ou "Seja o primeiro a avaliar" na PDP — nunca inventa um número.
 */

/**
 * Hash simples (soma dos charCodes) — suficiente para "espalhar" números
 * de forma reprodutível. Não é criptograficamente seguro nem precisa ser.
 */
export function hashCode(input: string): number {
  let total = 0;
  for (let i = 0; i < input.length; i++) {
    total += input.charCodeAt(i);
  }
  return total;
}

/** Devolve `true` para ~50% dos slugs — usado para mostrar/ocultar selo de oferta. */
export function mockHasDeal(slug: string): boolean {
  return hashCode(slug) % 2 === 0;
}

/** Preço "de" (sem desconto) — sempre 40% maior que o preço atual. */
export function mockOriginalPrice(price: number): number {
  return Math.round(price * 1.4 * 100) / 100;
}

/**
 * Percentual de desconto aplicado quando o produto é "deal".
 * (Argumentos ficam aqui para o caso de variar por slug/price no futuro.)
 */
export function mockDiscountPercent(): number {
  return 30;
}

/** Texto de "social proof" abaixo do título — "Mais de 200 compras no mês passado". */
export function mockSocialProof(slug: string): string {
  const buckets = [
    { threshold: 100, label: "Mais de 50 compras" },
    { threshold: 250, label: "Mais de 100 compras" },
    { threshold: 600, label: "Mais de 200 compras" },
    { threshold: 1500, label: "Mais de 500 compras" },
    { threshold: 5000, label: "Mais de 1 mil compras" },
    { threshold: Infinity, label: "Mais de 5 mil compras" },
  ];
  // Espalha entre 50 e 5000 usando hash.
  const value = 50 + (hashCode(slug) % 4951);
  const bucket = buckets.find((b) => value < b.threshold) ?? buckets[0];
  return `${bucket.label} no mês passado`;
}

/** Janela de "menor preço em N dias" — sempre 365 para simplificar. */
export function mockLowestPriceWindowDays(): number {
  return 365;
}

/** Selo "Mais vendido" — ~33% dos produtos. */
export function mockIsBestseller(slug: string): boolean {
  return hashCode(slug) % 3 === 0;
}

/** Selo "Em destaque" — ~25% dos produtos. */
export function mockIsFeatured(slug: string): boolean {
  return hashCode(slug) % 4 === 0;
}
