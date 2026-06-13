"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PriceFilterFormProps {
  initialMin: string;
  initialMax: string;
  onApply: (min: string, max: string) => void;
}

/**
 * Formulário isolado de faixa de preço.
 * Usar `key=` no consumidor remonta o componente quando a query muda,
 * evitando setState dentro de useEffect.
 */
export function PriceFilterForm({
  initialMin,
  initialMax,
  onApply,
}: PriceFilterFormProps) {
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApply(min, max);
      }}
      className="space-y-2"
      data-testid="filter-price-form"
    >
      <h3 className="font-semibold text-[#0f1111]">Faixa de preço</h3>
      <div className="flex gap-2 items-center">
        <Input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="Mín"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          aria-label="Preço mínimo"
          data-testid="filter-min-price"
        />
        <span className="text-[#565959]">—</span>
        <Input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="Máx"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          aria-label="Preço máximo"
          data-testid="filter-max-price"
        />
      </div>
      <Button
        type="submit"
        variant="outline"
        size="sm"
        className="w-full"
        data-testid="filter-price-apply"
      >
        Aplicar
      </Button>
    </form>
  );
}
