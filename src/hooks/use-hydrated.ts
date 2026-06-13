"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Retorna `false` no servidor e na primeira renderização do cliente,
 * depois `true`. Útil para evitar mismatches de hidratação em componentes
 * que dependem de dados que podem estar no cache do React Query (ou em
 * `localStorage`/`sessionStorage`) no cliente mas não no servidor.
 *
 * Use junto com a query: `if (!hydrated || !data) return <Skeleton />;`
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
