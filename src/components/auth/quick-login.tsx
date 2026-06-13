"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useLogin } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

// Apenas usuários CUSTOMER são expostos no front. O admin existe na API
// (necessário para mover pedidos por SHIPPED/DELIVERED via Swagger), mas não
// faz parte da experiência do site.
const SAMPLES: Array<{
  label: string;
  email: string;
  password: string;
}> = [
  { label: "alice", email: "alice@test.com", password: "Alice@123" },
  { label: "bob", email: "bob@test.com", password: "Bob@123" },
];

/**
 * Botões de login rápido — só renderiza fora de produção.
 * Útil pra apresentação e para o QA testar diferentes papéis.
 */
export function QuickLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useLogin();

  if (process.env.NODE_ENV === "production") return null;

  const handleQuickLogin = async (email: string, password: string) => {
    try {
      await login.mutateAsync({ email, password });
      const redirect = params.get("redirect") || "/";
      router.push(redirect);
    } catch {
      // toast já tratado
    }
  };

  return (
    <div
      className="mt-6 border-t border-[#dddddd] pt-4"
      data-testid="quick-login"
    >
      <p className="text-xs text-[#565959] mb-2">
        Login rápido (somente em desenvolvimento):
      </p>
      <div className="flex gap-2 flex-wrap">
        {SAMPLES.map((s) => (
          <Button
            key={s.email}
            type="button"
            variant="outline"
            size="sm"
            disabled={login.isPending}
            onClick={() => handleQuickLogin(s.email, s.password)}
            data-testid={`quick-login-${s.label}`}
          >
            Entrar como {s.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
