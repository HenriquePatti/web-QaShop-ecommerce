import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/api";

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Pendente",
  PAID: "Pago",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELED: "Cancelado",
};

const STATUS_VARIANT: Record<
  OrderStatus,
  "secondary" | "info" | "purple" | "success" | "destructive"
> = {
  PENDING: "secondary",
  PAID: "info",
  SHIPPED: "purple",
  DELIVERED: "success",
  CANCELED: "destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant={STATUS_VARIANT[status]}
      data-testid="order-status-badge"
      data-status={status}
    >
      {STATUS_LABEL[status]}
    </Badge>
  );
}
