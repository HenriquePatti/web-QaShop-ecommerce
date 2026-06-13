import { Check, X } from "lucide-react";
import type { OrderStatus } from "@/types/api";
import { cn } from "@/lib/utils";

const STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: "PENDING", label: "Pendente" },
  { key: "PAID", label: "Pago" },
  { key: "SHIPPED", label: "Enviado" },
  { key: "DELIVERED", label: "Entregue" },
];

const STEP_INDEX: Record<OrderStatus, number> = {
  PENDING: 0,
  PAID: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELED: -1,
};

export function OrderStatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "CANCELED") {
    return (
      <div
        className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-md p-3 text-sm text-[#b12704]"
        data-testid="order-timeline"
      >
        <X className="h-5 w-5 shrink-0" /> Pedido cancelado
      </div>
    );
  }

  const current = STEP_INDEX[status];

  return (
    <div className="overflow-x-auto -mx-1 px-1 pb-1">
      <ol
        className="flex min-w-[min(100%,20rem)] w-full items-center gap-1 sm:gap-2"
        data-testid="order-timeline"
      >
        {STEPS.map((step, idx) => {
          const reached = idx <= current;
          const active = idx === current;
          return (
            <li key={step.key} className="flex min-w-0 flex-1 items-center gap-1">
              <div className="flex w-full min-w-0 flex-col items-center">
                <div
                  className={cn(
                    "h-7 w-7 sm:h-8 sm:w-8 rounded-full flex items-center justify-center border-2 shrink-0",
                    reached
                      ? "bg-[#007600] border-[#007600] text-white"
                      : "bg-white border-[#dddddd] text-[#565959]",
                    active && "ring-4 ring-[#cdebcc]",
                  )}
                  data-testid={`timeline-step-${step.key}`}
                  data-active={active}
                  data-reached={reached}
                >
                  {reached ? (
                    <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  ) : (
                    <span className="text-[10px] sm:text-xs font-bold">
                      {idx + 1}
                    </span>
                  )}
                </div>
                <span
                  className={cn(
                    "mt-1 text-center text-[10px] sm:text-xs leading-tight",
                    reached
                      ? "text-[#0f1111] font-medium"
                      : "text-[#565959]",
                  )}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mb-4 h-0.5 min-w-2 flex-1 shrink",
                    idx < current ? "bg-[#007600]" : "bg-[#dddddd]",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
