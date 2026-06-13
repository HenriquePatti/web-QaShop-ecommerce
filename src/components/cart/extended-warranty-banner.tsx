"use client";

import { Shield } from "lucide-react";
import { toast } from "sonner";

/** Banner de proteção/garantia — apenas visual, sem checkout real. */
export function ExtendedWarrantyBanner() {
  return (
    <div
      className="rounded-md border border-[#dddddd] bg-[#f7f8f8] p-3 flex items-start gap-3"
      data-testid="extended-warranty-banner"
    >
      <Shield className="h-5 w-5 text-[#007185] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[#0f1111]">
          Proteja sua compra com garantia estendida
        </p>
        <p className="text-xs text-[#565959] mt-1">
          Cobertura adicional por 12 meses contra defeitos. Simulação educacional — sem cobrança real.
        </p>
        <button
          type="button"
          onClick={() => toast.info("Garantia estendida disponível em versão futura.")}
          className="mt-2 text-xs text-[#007185] hover:underline cursor-pointer"
        >
          Saiba mais
        </button>
      </div>
    </div>
  );
}
