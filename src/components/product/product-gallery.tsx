"use client";

import { useState } from "react";
import type { Product } from "@/types/api";
import { productImage } from "@/lib/format";
import { ProductListingImage } from "./product-listing-image";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  product: Pick<Product, "slug" | "name" | "imageUrl">;
}

/**
 * Galeria do PDP — uma imagem da API com zoom no hover.
 * Miniaturas repetem a mesma foto (única `imageUrl` disponível).
 */
export function ProductGallery({ product }: ProductGalleryProps) {
  const [zoom, setZoom] = useState(false);
  const src = productImage(product, 600);

  return (
    <div data-testid="product-gallery" className="space-y-2">
      <div
        className="overflow-hidden rounded-md border border-[#dddddd]"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
      >
        <ProductListingImage
          src={src}
          alt={product.name}
          variant="gallery"
          priority
          className={cn(
            "transition-transform duration-300",
            zoom && "scale-110",
          )}
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-md border-2 border-[#007185] p-0.5 cursor-default"
          aria-label="Imagem principal"
        >
          <ProductListingImage
            src={src}
            alt=""
            variant="thumb-sm"
          />
        </button>
        <span className="text-xs text-[#565959]">1 imagem disponível</span>
      </div>
    </div>
  );
}
