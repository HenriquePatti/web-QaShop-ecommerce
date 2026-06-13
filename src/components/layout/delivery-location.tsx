"use client";

import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  HEADER_CONTROL_ROW_CLASS,
} from "@/lib/page-layout";

interface DeliveryLocationProps {
  compact?: boolean;
  className?: string;
}

/** Strip de localização — visual; CEP não persiste (sem API de frete). */
export function DeliveryLocation({
  compact = false,
  className = "",
}: DeliveryLocationProps) {
  function handleClick() {
    toast.info("Atualização de CEP disponível em versão futura.");
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          HEADER_CONTROL_ROW_CLASS,
          "w-full min-w-0 text-left text-white cursor-pointer",
          className,
        )}
        aria-label="Atualizar CEP de entrega"
        data-testid="header-location-compact"
      >
        <MapPin className="h-4 w-4 shrink-0" />
        <span className="text-xs leading-tight truncate">
          Entregar em <strong className="font-bold">São Paulo</strong>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        HEADER_CONTROL_ROW_CLASS,
        "text-white text-left cursor-pointer group min-w-0 max-w-[240px]",
        className,
      )}
      aria-label="Atualizar CEP de entrega"
      data-testid="header-location"
    >
      <MapPin className="h-4 w-4 shrink-0 self-center" />
      <div className="flex min-w-0 flex-col justify-center leading-tight gap-0.5">
        <div className="text-[11px] text-gray-300 truncate">
          Entrega em São Paulo 01000-000
        </div>
        <div className="text-sm font-bold group-hover:underline decoration-white">
          Atualizar CEP
        </div>
      </div>
    </button>
  );
}
