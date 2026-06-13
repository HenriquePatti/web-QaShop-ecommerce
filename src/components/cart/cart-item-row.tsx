"use client";

import Link from "next/link";
import { toast } from "sonner";
import type { CartItem } from "@/types/api";
import { productImage, pluralize, formatBRL } from "@/lib/format";
import { estimateDelivery } from "@/lib/delivery";
import {
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/use-cart";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { Price } from "@/components/product/price";

interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  const delivery = estimateDelivery(item.product.slug);

  const inactive = !item.product.active;
  const overStock = item.quantity > item.product.stock;

  const handleQty = (qty: number) => {
    if (qty < 0) return;
    update.mutate({ productId: item.productId, quantity: qty });
  };

  function handleSaveForLater() {
    toast.info("Salvar para mais tarde disponível em versão futura.");
  }

  return (
    <div
      className="flex flex-col gap-3 border-b border-[#dddddd] py-4 sm:flex-row sm:items-start sm:gap-4"
      data-testid="cart-item"
      data-product-id={item.productId}
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <Link href={`/products/${item.product.slug}`} className="shrink-0">
          <ProductListingImage
            src={productImage(item.product, 200)}
            alt={item.product.name}
            variant="thumb-md"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/products/${item.product.slug}`}
            className="!text-[#0f1111] hover:!text-[#c7511f] text-base font-medium line-clamp-2"
          >
            {item.product.name}
          </Link>
          <p className="text-xs text-[#565959] mt-1">
            {formatBRL(item.unitPrice ?? item.product.price)} cada
          </p>
          {(inactive || overStock) && (
            <p className="text-sm text-[#b12704] mt-1">
              {inactive
                ? "Este produto não está mais disponível."
                : `Apenas ${item.product.stock} ${pluralize(
                    item.product.stock,
                    "unidade",
                    "unidades",
                  )} em estoque.`}
            </p>
          )}
          {item.product.stock > 0 && !inactive && !overStock && (
            <p className="text-sm text-[#007600] mt-1">Em estoque</p>
          )}
          {delivery && (
            <p className="text-xs text-[#565959] mt-1">
              Entrega estimada:{" "}
              <span className="text-[#007600] font-medium">
                {delivery.dateLabel}
              </span>
            </p>
          )}
          <div className="mt-2 sm:hidden">
            <Price value={item.lineTotal ?? 0} size="lg" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center border border-[#dddddd] rounded-md overflow-hidden">
              <button
                type="button"
                onClick={() => handleQty(item.quantity - 1)}
                className="px-3 py-1 hover:bg-[#f3f4f6] cursor-pointer"
                aria-label="Diminuir quantidade"
                data-testid="qty-decrement"
                disabled={update.isPending}
              >
                −
              </button>
              <span
                className="px-3 py-1 min-w-[2rem] text-center text-sm"
                data-testid="qty-value"
              >
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => handleQty(item.quantity + 1)}
                className="px-3 py-1 hover:bg-[#f3f4f6] cursor-pointer"
                aria-label="Aumentar quantidade"
                data-testid="qty-increment"
                disabled={update.isPending}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => remove.mutate(item.productId)}
              className="text-sm text-[#007185] hover:underline cursor-pointer"
              data-testid="remove-item"
            >
              Excluir
            </button>
            <button
              type="button"
              onClick={handleSaveForLater}
              className="text-sm text-[#007185] hover:underline cursor-pointer"
              data-testid="save-for-later"
            >
              Salvar para mais tarde
            </button>
          </div>
        </div>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <Price value={item.lineTotal ?? 0} size="lg" />
      </div>
    </div>
  );
}
