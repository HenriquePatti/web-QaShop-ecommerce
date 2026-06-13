"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";
import { Footer } from "./footer";
import { CartSheet } from "@/components/cart/cart-sheet";

interface LayoutShellProps {
  children: React.ReactNode;
}

/**
 * Wrapper client-side responsável por:
 * - decidir se o `<Header />` e `<Footer />` globais devem aparecer
 *   (escondidos no `/checkout`, que tem layout próprio simplificado);
 * - montar o `<CartSheet />` global (slide panel pós add-to-cart).
 */
export function LayoutShell({ children }: LayoutShellProps) {
  const pathname = usePathname();
  const isCheckout = pathname?.startsWith("/checkout") ?? false;

  return (
    <>
      {!isCheckout && <Header />}
      <main className="flex-1 w-full min-w-0 overflow-x-hidden">{children}</main>
      {!isCheckout && <Footer />}
      <CartSheet />
    </>
  );
}
