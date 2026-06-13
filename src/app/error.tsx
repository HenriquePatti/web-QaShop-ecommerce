"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-[#0f1111]">Algo deu errado</h1>
      <p className="mt-2 text-sm text-[#565959]">
        {error.message || "Erro inesperado. Tente novamente."}
      </p>
      <div className="mt-6">
        <Button onClick={() => reset()} variant="amazonYellow">
          Tentar novamente
        </Button>
      </div>
    </div>
  );
}
