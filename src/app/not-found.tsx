import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-[#0f1111]">
        Página não encontrada
      </h1>
      <p className="mt-2 text-sm text-[#565959]">
        O endereço que você acessou não existe ou foi movido.
      </p>
      <div className="mt-6">
        <Button asChild variant="amazonYellow">
          <Link href="/">Voltar à página inicial</Link>
        </Button>
      </div>
    </div>
  );
}
