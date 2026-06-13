"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthReady } from "@/hooks/use-auth-ready";
import {
  useCancelOrder,
  useOrder,
  usePayOrder,
} from "@/hooks/use-orders";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { OrderStatusTimeline } from "@/components/order/order-status-timeline";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Price } from "@/components/product/price";
import { formatDateTime } from "@/lib/format";

interface OrderDetailProps {
  id: string;
}

export function OrderDetail({ id }: OrderDetailProps) {
  const router = useRouter();
  const { authReady, isAuthenticated } = useAuthReady();
  const { data: order, isLoading, isFetching, isError } = useOrder(id);
  const pay = usePayOrder();
  const cancel = useCancelOrder();

  useEffect(() => {
    if (authReady && !isAuthenticated) {
      router.replace(`/login?redirect=/account/orders/${id}`);
    }
  }, [authReady, isAuthenticated, id, router]);

  if (!authReady || (isAuthenticated && (isLoading || isFetching))) {
    return (
      <div className="mx-auto max-w-4xl px-3 py-6">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  if (isError || !order) {
    return (
      <div className="mx-auto max-w-4xl px-3 py-12 text-center">
        <p className="text-[#b12704]">Pedido não encontrado.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/account/orders">Voltar para pedidos</Link>
        </Button>
      </div>
    );
  }

  const canPay = order.status === "PENDING";
  const canCancel = order.status === "PENDING" || order.status === "PAID";

  return (
    <div
      className="mx-auto max-w-4xl px-3 py-6"
      data-testid="order-detail"
      data-order-id={order.id}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4">
        <div className="min-w-0">
          <Link href="/account/orders" className="text-sm">
            ← Voltar para pedidos
          </Link>
          <h1 className="text-2xl font-bold mt-1">
            Pedido #{order.id.slice(-8)}
          </h1>
          <p className="text-xs text-[#565959]">
            Realizado em {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="self-start shrink-0">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="bg-white border border-[#dddddd] rounded-md p-5 mb-4">
        <h2 className="font-semibold mb-3">Status do pedido</h2>
        <OrderStatusTimeline status={order.status} />
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="bg-white border border-[#dddddd] rounded-md p-4 sm:p-5 min-w-0">
          <h2 className="font-semibold mb-3">Itens do pedido</h2>
          <ul className="divide-y divide-[#eaeded]">
            {order.items.map((it) => (
              <li
                key={it.id}
                className="py-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"
                data-testid="order-item"
              >
                <div>
                  <p className="font-medium">{it.productName}</p>
                  <p className="text-xs text-[#565959]">
                    Qtd: {it.quantity} · <Price value={it.unitPrice} size="sm" />
                  </p>
                </div>
                <Price value={it.unitPrice * it.quantity} size="sm" />
              </li>
            ))}
          </ul>

          <h2 className="font-semibold mt-6 mb-2">Endereço de entrega</h2>
          <p className="text-sm text-[#565959] break-words" data-testid="shipping-address">
            {order.shippingAddress}
          </p>
        </section>
        <aside className="bg-white border border-[#dddddd] rounded-md p-4 sm:p-5 h-fit w-full self-start space-y-3 shrink-0">
          <h2 className="font-semibold">Resumo</h2>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <Price value={order.subtotal} size="sm" />
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#007600]">
                <span>Desconto {order.couponCode ? `(${order.couponCode})` : ""}</span>
                <span>
                  − <Price value={order.discount} size="sm" />
                </span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-2 border-t border-[#dddddd]">
              <span>Total</span>
              <Price
                value={order.total}
                size="md"
                className="text-[#b12704]"
              />
            </div>
          </div>
          <div className="space-y-2 pt-2">
            {canPay && (
              <Button
                variant="amazonYellow"
                className="w-full"
                onClick={() => pay.mutate(order.id)}
                disabled={pay.isPending}
                data-testid="pay-order-button"
              >
                {pay.isPending ? "Processando..." : "Pagar pedido"}
              </Button>
            )}
            {canCancel && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => cancel.mutate(order.id)}
                disabled={cancel.isPending}
                data-testid="cancel-order-button"
              >
                {cancel.isPending ? "Cancelando..." : "Cancelar pedido"}
              </Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
