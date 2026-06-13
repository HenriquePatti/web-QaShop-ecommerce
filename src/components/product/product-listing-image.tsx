"use client";

import Image from "next/image";
import {
  CATEGORY_LISTING_IMAGE_WRAP_CLASS,
  GALLERY_LISTING_IMAGE_WRAP_CLASS,
  LISTING_IMAGE_CLASS,
  LISTING_IMAGE_SIZES,
  LISTING_IMAGE_WRAP_CLASS,
  PRODUCT_LISTING_IMAGE_WRAP_CLASS,
  THUMB_IMAGE_SIZE_CLASS,
  THUMB_LISTING_IMAGE_WRAP_CLASS,
  type ProductThumbSize,
} from "@/lib/product-layout";
import { cn } from "@/lib/utils";

export type ProductListingImageVariant =
  | "category"
  | "product"
  | "gallery"
  | `thumb-${ProductThumbSize}`;

interface ProductListingImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapClassName?: string;
  /** category | product | gallery | thumb-xs/sm/md/lg */
  variant?: ProductListingImageVariant;
  priority?: boolean;
}

const THUMB_SIZES_ATTR: Record<ProductThumbSize, string> = {
  xs: "40px",
  sm: "56px",
  md: "80px",
  lg: "128px",
};

function resolveWrapClasses(variant: ProductListingImageVariant): string {
  if (variant.startsWith("thumb-")) {
    const size = variant.replace("thumb-", "") as ProductThumbSize;
    return cn(THUMB_LISTING_IMAGE_WRAP_CLASS, THUMB_IMAGE_SIZE_CLASS[size]);
  }

  const widthClass =
    variant === "category"
      ? CATEGORY_LISTING_IMAGE_WRAP_CLASS
      : variant === "gallery"
        ? GALLERY_LISTING_IMAGE_WRAP_CLASS
        : PRODUCT_LISTING_IMAGE_WRAP_CLASS;

  return cn(LISTING_IMAGE_WRAP_CLASS, widthClass);
}

function resolveSizes(variant: ProductListingImageVariant): string {
  if (variant.startsWith("thumb-")) {
    const size = variant.replace("thumb-", "") as ProductThumbSize;
    return THUMB_SIZES_ATTR[size];
  }
  if (variant === "gallery") {
    return "(max-width: 1024px) 90vw, 480px";
  }
  return LISTING_IMAGE_SIZES;
}

/** Imagem de produto/categoria — proporção unificada em todo o site. */
export function ProductListingImage({
  src,
  alt,
  className,
  wrapClassName,
  variant = "product",
  priority = false,
}: ProductListingImageProps) {
  return (
    <div className={cn(resolveWrapClasses(variant), wrapClassName)}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={resolveSizes(variant)}
        className={cn(LISTING_IMAGE_CLASS, className)}
      />
    </div>
  );
}
