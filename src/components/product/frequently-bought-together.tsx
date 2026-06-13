"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types/api";
import { useRelatedProducts } from "@/hooks/use-products";
import { useAddToCart } from "@/hooks/use-cart";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useCartSheetStore } from "@/stores/cart-sheet-store";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { productImage, formatBRL } from "@/lib/format";
import { PAGE_PANEL_CLASS } from "@/lib/page-layout";
import { Skeleton } from "@/components/ui/skeleton";

interface FrequentlyBoughtTogetherProps {
  product: Product;
}

export function FrequentlyBoughtTogether({
  product,
}: FrequentlyBoughtTogetherProps) {
  const { data: related, isLoading } = useRelatedProducts(product.slug, 2);
  const bundle = useMemo(() => {
    if (!related || related.length < 2) return null;
    return [product, related[0], related[1]];
  }, [product, related]);

  const [selected, setSelected] = useState<Record<string, boolean>>({});

  if (isLoading) {
    return <Skeleton className="h-40 w-full rounded-md" />;
  }

  if (!bundle) return null;

  const selectedProducts = bundle.filter((p) => selected[p.id] !== false);
  const total = selectedProducts.reduce((s, p) => s + p.price, 0);

  return (
    <section
      className={`mt-4 ${PAGE_PANEL_CLASS}`}
      data-testid="frequently-bought-together"
    >
      <h2 className="text-lg font-bold text-[#0f1111] mb-3">
        Frequentemente comprados juntos
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        {bundle.map((p, i) => (
          <div key={p.id} className="flex items-center gap-2">
            {i > 0 && <Plus className="h-4 w-4 text-[#565959]" aria-hidden="true" />}
            <label className="flex flex-col items-center gap-1 cursor-pointer max-w-[100px]">
              <input
                type="checkbox"
                checked={selected[p.id] !== false}
                onChange={(e) =>
                  setSelected((s) => ({ ...s, [p.id]: e.target.checked }))
                }
                className="accent-[#ffa41c]"
              />
              <ProductListingImage
                src={productImage(p, 120)}
                alt={p.name}
                variant="thumb-md"
              />
              <Link
                href={`/products/${p.slug}`}
                className="text-[10px] text-center line-clamp-2 hover:underline"
              >
                {p.name}
              </Link>
              <Price value={p.price} size="sm" />
            </label>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#dddddd] pt-3">
        <p className="text-sm text-[#0f1111]">
          Preço total:{" "}
          <strong className="text-[#b12704]">{formatBRL(total)}</strong>
        </p>
        <BundleAddButton products={selectedProducts} mainProductId={product.id} />
      </div>
    </section>
  );
}

function BundleAddButton({
  products,
  mainProductId,
}: {
  products: Product[];
  mainProductId: string;
}) {
  const router = useRouter();
  const { isAuthenticated } = useAuthReady();
  const addToCart = useAddToCart({ silent: true });
  const openCartSheet = useCartSheetStore((s) => s.openSheet);

  if (products.length === 0) return null;

  async function handleBundleAdd() {
    if (!isAuthenticated) {
      toast.info("Faça login para adicionar ao carrinho");
      router.push("/login");
      return;
    }
    try {
      for (const p of products) {
        await addToCart.mutateAsync({ productId: p.id, quantity: 1 });
      }
      openCartSheet(mainProductId);
      router.push(`/cart/added?productId=${mainProductId}`);
    } catch {
      // toast no hook
    }
  }

  return (
    <Button
      type="button"
      variant="amazonYellow"
      className="rounded-full text-sm"
      onClick={handleBundleAdd}
      disabled={addToCart.isPending}
      data-testid="bundle-add-button"
    >
      Adicionar {products.length} ao carrinho
    </Button>
  );
}
