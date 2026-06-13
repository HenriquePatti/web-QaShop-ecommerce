import { Suspense } from "react";
import { CartAddedClient } from "./cart-added-client";

export const metadata = {
  title: "Adicionado ao carrinho — QaShop",
};

export default function CartAddedPage() {
  // useSearchParams precisa de Suspense boundary no App Router.
  return (
    <Suspense fallback={null}>
      <CartAddedClient />
    </Suspense>
  );
}
