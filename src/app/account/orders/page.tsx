"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useOrders } from "@/hooks/use-orders";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/product/price";
import { formatDateTime, pluralize } from "@/lib/format";

export default function OrdersPage() {
  const router = useRouter();
  const { authReady, isAuthenticated } = useAuthReady();
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching } = useOrders(page, 10);

  useEffect(() => {
    if (authReady && !isAuthenticated) {
      router.replace("/login?redirect=/account/orders");
    }
  }, [authReady, isAuthenticated, router]);

  if (!authReady || (isAuthenticated && (isLoading || isFetching))) {
    return (
      <div className="mx-auto max-w-4xl px-3 py-6">
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const totalPages = data?.meta.totalPages ?? 0;

  return (
    <div
      className="mx-auto max-w-4xl px-3 py-6"
      data-testid="orders-page"
    >
      <h1 className="text-2xl font-bold mb-4 text-[#0f1111]">Seus pedidos</h1>
      {(!data || data.data.length === 0) && (
        <div
          className="bg-white border border-[#dddddd] rounded-md p-6 text-center text-[#565959]"
          data-testid="orders-empty"
        >
          Você ainda não tem pedidos.
          <div className="mt-3">
            <Button asChild variant="amazonYellow">
              <Link href="/products">Ir às compras</Link>
            </Button>
          </div>
        </div>
      )}
      <div className="space-y-3" data-testid="orders-list">
        {data?.data.map((o) => (
          <article
            key={o.id}
            className="bg-white border border-[#dddddd] rounded-md p-4"
            data-testid="order-row"
            data-order-id={o.id}
          >
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dddddd] pb-3 mb-3">
              <div>
                <div className="text-xs text-[#565959]">PEDIDO REALIZADO</div>
                <div className="text-sm">{formatDateTime(o.createdAt)}</div>
              </div>
              <div>
                <div className="text-xs text-[#565959]">TOTAL</div>
                <div>
                  <Price value={o.total} size="sm" />
                </div>
              </div>
              <div>
                <div className="text-xs text-[#565959]">STATUS</div>
                <OrderStatusBadge status={o.status} />
              </div>
              <div>
                <div className="text-xs text-[#565959]">
                  Nº DO PEDIDO #{o.id.slice(-8)}
                </div>
                <Link
                  href={`/account/orders/${o.id}`}
                  className="text-sm"
                  data-testid="order-details-link"
                >
                  Ver detalhes
                </Link>
              </div>
            </header>
            <ul className="text-sm space-y-1">
              {o.items.slice(0, 3).map((it) => (
                <li
                  key={it.id}
                  className="flex justify-between text-[#0f1111]"
                >
                  <span className="truncate pr-2">
                    {it.productName} × {it.quantity}
                  </span>
                  <Price
                    value={it.unitPrice * it.quantity}
                    size="sm"
                  />
                </li>
              ))}
              {o.items.length > 3 && (
                <li className="text-xs text-[#565959]">
                  + {o.items.length - 3}{" "}
                  {pluralize(o.items.length - 3, "item", "itens")}
                </li>
              )}
            </ul>
          </article>
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Anterior
          </Button>
          <span className="text-sm">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}
