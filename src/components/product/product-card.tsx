"use client";

import Link from "next/link";
import type { Product } from "@/types/api";
import { productImage } from "@/lib/format";
import { useListingAddToCart } from "@/hooks/use-listing-add-to-cart";
import {
  mockDiscountPercent,
  mockHasDeal,
  mockIsBestseller,
  mockIsFeatured,
} from "@/lib/mocks";
import {
  PRODUCT_CARD_BODY_CLASS,
  PRODUCT_CARD_CATEGORY_CLASS,
  PRODUCT_CARD_FOOTER_CLASS,
  PRODUCT_CARD_RATING_CLASS,
  PRODUCT_CARD_SHELL_CLASS,
  PRODUCT_CARD_STOCK_CLASS,
  PRODUCT_CARD_TITLE_CLASS,
} from "@/lib/product-layout";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart-button";
import { ProductListingImage } from "./product-listing-image";
import { Price } from "./price";
import { PriceTag } from "./price-tag";
import { RatingStars } from "./rating-stars";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const outOfStock = product.stock <= 0;
  const { handleAdd, isPending } = useListingAddToCart(product);
  const hasDeal = mockHasDeal(product.slug);
  const showBestseller = mockIsBestseller(product.slug);
  const showFeatured = mockIsFeatured(product.slug);

  return (
    <div
      className={cn(
        PRODUCT_CARD_SHELL_CLASS,
        "group transition-all duration-150 hover:-translate-y-px hover:border-[#007185] hover:shadow-sm",
      )}
      data-testid="product-card"
      data-slug={product.slug}
    >
      <div className={PRODUCT_CARD_BODY_CLASS}>
        <Link href={`/products/${product.slug}`} className="mb-3 block shrink-0 relative">
          <ProductListingImage
            src={productImage(product)}
            alt={product.name}
            variant="product"
          />
          {hasDeal && (
            <span className="absolute top-1 left-1 rounded bg-[#cc0c39] px-1.5 py-0.5 text-[10px] font-bold text-white">
              -{mockDiscountPercent()}%
            </span>
          )}
          {showBestseller && (
            <span className="absolute top-1 right-1 rounded bg-[#232f3e] px-1.5 py-0.5 text-[10px] font-medium text-white">
              Mais vendido
            </span>
          )}
        </Link>

        <Link
          href={`/products/${product.slug}`}
          className={cn(
            PRODUCT_CARD_TITLE_CLASS,
            "!text-[#0f1111] hover:!text-[#c7511f] group-hover:text-[#c7511f]",
          )}
          title={product.name}
        >
          {product.name}
        </Link>

        <div className={PRODUCT_CARD_CATEGORY_CLASS}>
          {product.category?.name ?? "\u00A0"}
        </div>

        {showFeatured && (
          <span className="mt-1 inline-block text-[10px] font-medium text-[#007600]">
            Em destaque
          </span>
        )}

        <div className={cn(PRODUCT_CARD_RATING_CLASS, "flex items-center gap-1 min-h-4")}>
          {(product.reviewsCount ?? 0) > 0 ? (
            <>
              <RatingStars value={product.avgRating ?? 0} />
              <span className="text-xs text-[#007185]">
                ({product.reviewsCount!.toLocaleString("pt-BR")})
              </span>
            </>
          ) : (
            <span className="text-xs text-[#565959]">Sem avaliações ainda</span>
          )}
        </div>

        <div className={cn(PRODUCT_CARD_FOOTER_CLASS, "w-full space-y-1.5 pt-2")}>
          {hasDeal ? (
            <PriceTag price={product.price} slug={product.slug} size="md" />
          ) : (
            <Price value={product.price} size="lg" />
          )}
          <div className={PRODUCT_CARD_STOCK_CLASS}>
            {outOfStock ? (
              <span className="font-medium text-[#b12704]">Sem estoque</span>
            ) : (
              <span className="text-[#0f1111]">
                <span className="font-bold text-[#007600]">Frete GRÁTIS</span>{" "}
                <span className="text-[#565959]">para sua região</span>
              </span>
            )}
          </div>
          <AddToCartButton
            onClick={handleAdd}
            outOfStock={outOfStock}
            loading={isPending}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
