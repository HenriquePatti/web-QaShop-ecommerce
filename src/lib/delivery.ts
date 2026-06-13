/**
 * Estimativa de entrega visual (mock). Não há integração com Correios.
 *
 * - `dateLabel`: data prevista no formato pt-BR ("amanhã, 15 de maio").
 *   Pula fim de semana (sábado/domingo viram segunda).
 * - `timeWindow`: janela determinística "Xh Ymin" derivada do slug,
 *   entre 1h e ~5h, para ficar parecido com a mensagem da Amazon
 *   "Caso você compre dentro de 4h 32min".
 */

import { hashCode } from "./mocks";

// Em PT-BR, nomes de meses são grafados em minúsculo no meio de frase
// ("amanhã, 15 de maio") — só vão capitalizados se iniciam o período.
const MONTHS_PT = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

function nextBusinessDay(from: Date): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + 1);
  // 0 = domingo, 6 = sábado
  while (date.getDay() === 0 || date.getDay() === 6) {
    date.setDate(date.getDate() + 1);
  }
  return date;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isTomorrow(now: Date, target: Date): boolean {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameDay(tomorrow, target);
}

export interface DeliveryEstimate {
  /** Texto visual: "amanhã, 15 de Maio" ou "segunda-feira, 18 de Maio". */
  dateLabel: string;
  /** Janela "Xh Ymin" para a frase "Caso você compre dentro de ...". */
  timeWindow: string;
  /** Data prevista (objeto cru, caso o consumidor precise). */
  date: Date;
}

const WEEKDAY_PT = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

/**
 * Calcula data e janela de tempo determinísticas. Roda no cliente para
 * que SSR/CSR não fiquem "fora de fase" — chame só dentro de um efeito
 * ou em um Client Component.
 */
export function estimateDelivery(slug: string): DeliveryEstimate {
  const now = new Date();
  const target = nextBusinessDay(now);

  let dayPart: string;
  if (isTomorrow(now, target)) {
    dayPart = "amanhã";
  } else {
    dayPart = WEEKDAY_PT[target.getDay()];
  }
  const dateLabel = `${dayPart}, ${target.getDate()} de ${MONTHS_PT[target.getMonth()]}`;

  // Janela de 1h a 5h, minutos 0..59 — tudo derivado do slug
  const h = (hashCode(slug) % 5) + 1;
  const m = hashCode(slug + "min") % 60;
  const timeWindow = `${h}h ${m.toString().padStart(2, "0")}min`;

  return { dateLabel, timeWindow, date: target };
}
