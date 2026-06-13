"use client";

import Link from "next/link";
import type { Product } from "@/types/api";
import { productImage } from "@/lib/format";
import { useListingAddToCart } from "@/hooks/use-listing-add-to-cart";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { PriceTag } from "@/components/product/price-tag";
import { RatingStars } from "@/components/product/rating-stars";
import { AddToCartButton } from "@/components/product/add-to-cart-button";

interface ProductListRowProps {
  product: Product;
}

/** Vista em lista — estilo marketplace denso. */
export function ProductListRow({ product }: ProductListRowProps) {
  const outOfStock = product.stock <= 0;
  const { handleAdd, isPending } = useListingAddToCart(product);

  return (
    <article
      className="flex flex-col gap-3 border-b border-[#dddddd] py-4 last:border-b-0 sm:flex-row sm:gap-4"
      data-testid="product-list-row"
      data-slug={product.slug}
    >
      <Link href={`/products/${product.slug}`} className="shrink-0 w-28 sm:w-36">
        <ProductListingImage
          src={productImage(product)}
          alt={product.name}
          variant="product"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/products/${product.slug}`}
          className="text-sm font-medium text-[#0f1111] hover:text-[#c7511f] line-clamp-2"
        >
          {product.name}
        </Link>
        {product.category && (
          <span className="text-xs text-[#565959]">{product.category.name}</span>
        )}
        <div className="flex items-center gap-1 min-h-4">
          {(product.reviewsCount ?? 0) > 0 ? (
            <>
              <RatingStars value={product.avgRating ?? 0} size="sm" />
              <span className="text-xs text-[#007185]">
                ({product.reviewsCount!.toLocaleString("pt-BR")})
              </span>
            </>
          ) : (
            <span className="text-xs text-[#565959]">Sem avaliações ainda</span>
          )}
        </div>
        <PriceTag price={product.price} slug={product.slug} size="md" />
        {!outOfStock && (
          <p className="text-xs text-[#007600]">
            <span className="font-bold">Frete GRÁTIS</span>{" "}
            <span className="text-[#565959]">para sua região</span>
          </p>
        )}
      </div>
      <div className="flex w-full shrink-0 flex-col justify-center gap-2 sm:w-40">
        <AddToCartButton
          onClick={handleAdd}
          outOfStock={outOfStock}
          loading={isPending}
          className="w-full"
        />
      </div>
    </article>
  );
}
