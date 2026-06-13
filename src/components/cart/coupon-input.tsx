"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useValidateCoupon } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";

interface CouponInputProps {
  orderValue: number;
  onApplied: (data: {
    code: string;
    discount: number;
    finalValue: number;
  }) => void;
  appliedCode?: string | null;
  onCleared?: () => void;
}

export function CouponInput({
  orderValue,
  onApplied,
  appliedCode,
  onCleared,
}: CouponInputProps) {
  const [code, setCode] = useState("");
  const validate = useValidateCoupon();

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    try {
      const result = await validate.mutateAsync({
        code: trimmed,
        orderValue,
      });
      if (!result.valid) {
        toast.error(result.reason ?? "Cupom inválido");
        return;
      }
      onApplied({
        code: trimmed,
        discount: result.discount,
        finalValue: result.finalValue,
      });
      toast.success(`Cupom ${trimmed} aplicado!`);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao validar cupom";
      toast.error(msg);
    }
  };

  if (appliedCode) {
    return (
      <div
        className="flex items-center justify-between bg-[#f0f9eb] border border-[#a5d6a7] rounded-md p-2 text-sm"
        data-testid="coupon-applied"
      >
        <span className="text-[#0f1111]">
          Cupom aplicado:{" "}
          <strong className="font-bold">{appliedCode}</strong>
        </span>
        <button
          type="button"
          onClick={() => {
            setCode("");
            onCleared?.();
          }}
          className="text-[#007185] hover:underline cursor-pointer"
          data-testid="coupon-remove"
        >
          Remover
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleApply}
      className="flex gap-2"
      data-testid="coupon-form"
    >
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Código do cupom"
        aria-label="Código do cupom"
        data-testid="coupon-input"
      />
      <Button
        type="submit"
        variant="outline"
        disabled={validate.isPending || !code.trim()}
        data-testid="coupon-apply"
      >
        {validate.isPending ? "..." : "Aplicar"}
      </Button>
    </form>
  );
}
