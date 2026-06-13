"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { SITE_MAX_WIDTH_CLASS } from "@/lib/page-layout";

/**
 * Faixa amarela exibida acima da hero quando o usuário NÃO está logado.
 * Some completamente após hidratação se houver token.
 */
export function LoginBanner() {
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);

  // Antes da hidratação, evitamos flash mostrando vazio.
  if (!hydrated || token) return null;

  return (
    <div
      className="bg-[#FFF3E0] border-b border-[#FFD79A]"
      data-testid="login-banner"
    >
      <div className={`mx-auto ${SITE_MAX_WIDTH_CLASS} flex flex-wrap items-center justify-center gap-3 px-3 py-2 text-sm text-[#0f1111]`}>
        <span>
          Olá! Faça login para sua melhor experiência.{" "}
          <Link
            href="/login"
            className="font-bold !text-[#0f1111] hover:underline"
          >
            Fazer login de forma segura
          </Link>
        </span>
        <Link
          href="/register"
          className="bg-[#ffd814] hover:bg-[#f7ca00] text-[#0f1111] text-xs font-semibold px-3 py-1 rounded-full"
        >
          Cadastre-se
        </Link>
      </div>
    </div>
  );
}
