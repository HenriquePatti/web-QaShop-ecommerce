"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Leaf, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useProduct } from "@/hooks/use-products";
import { useOrders } from "@/hooks/use-orders";
import { useAuthStore } from "@/stores/auth-store";
import { ProductGallery } from "@/components/product/product-gallery";
import { BuyBox } from "@/components/product/buy-box";
import { CategoryLine } from "@/components/product/category-line";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { FrequentlyBoughtTogether } from "@/components/product/frequently-bought-together";
import { MobileBuyBar } from "@/components/product/mobile-buy-bar";
import { ProductSpecsTable } from "@/components/product/product-specs-table";
import { PriceTag } from "@/components/product/price-tag";
import { RatingStars } from "@/components/product/rating-stars";
import { ReviewList } from "@/components/product/review-list";
import { ReviewFormDialog } from "@/components/product/review-form-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mockSocialProof } from "@/lib/mocks";
import { formatBRL } from "@/lib/format";
import { PageContainer } from "@/components/layout/page-container";
import { PAGE_PANEL_CLASS } from "@/lib/page-layout";

interface ProductDetailProps {
  slug: string;
}

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "Pagamentos e Segurança" },
  { icon: Truck, label: "Enviado pela QaShop" },
  { icon: RotateCcw, label: "Política de devolução" },
];

export function ProductDetail({ slug }: ProductDetailProps) {
  const { data: product, isLoading, isError } = useProduct(slug);
  const token = useAuthStore((s) => s.token);
  const { data: ordersData } = useOrders({
    productId: product?.id,
    status: "DELIVERED",
    page: 1,
    pageSize: 1,
  });

  const eligibleOrderId = useMemo(() => {
    if (!product || !ordersData) return null;
    return ordersData.data[0]?.id ?? null;
  }, [product, ordersData]);

  if (isLoading) {
    return (
      <PageContainer>
        <div className="grid grid-cols-1 gap-4 items-start min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_280px]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </PageContainer>
    );
  }
  if (isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-3 py-12 text-center">
        <p className="text-[#b12704]">Produto não encontrado.</p>
      </div>
    );
  }

  const bullets = product.description
    .split(/\n|\. /)
    .map((s) => s.trim())
    .filter(Boolean);

  const rating = product.avgRating ?? 0;
  const reviewsCount = product.reviewsCount ?? 0;
  const hasReviews = reviewsCount > 0;
  const installment = product.price / 10;

  const breadcrumbItems = [
    { label: "Início", href: "/" },
    ...(product.category
      ? [
          {
            label: product.category.name,
            href: `/products?category=${product.category.slug}`,
          },
        ]
      : []),
    { label: product.name },
  ];

  return (
    <>
      <CategoryLine product={product} />

      <PageContainer testId="product-detail" className="pb-20 lg:pb-4">
        <Breadcrumb items={breadcrumbItems} className="mb-3" />

        <div className={`${PAGE_PANEL_CLASS} grid grid-cols-1 gap-4 items-start min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_280px]`}>
          <div>
            <ProductGallery product={product} />
          </div>
          <div className="space-y-3">
            {product.category && (
              <Link
                href={`/products?category=${product.category.slug}`}
                className="text-sm"
              >
                Marca: <strong>{product.category.name}</strong>
              </Link>
            )}
            <h1
              className="text-2xl sm:text-3xl font-normal text-[#0f1111]"
              data-testid="product-title"
            >
              {product.name}
            </h1>

            <div className="inline-flex items-center gap-1 text-xs text-[#007600] border border-[#007600]/30 bg-[#e8f5e9] px-2 py-0.5 rounded">
              <Leaf className="h-3 w-3" />
              <span>1 característica sustentável</span>
            </div>

            <div className="flex items-center gap-2">
              {hasReviews ? (
                <>
                  <RatingStars value={rating} size="md" showValue />
                  <span className="text-sm text-[#007185]">
                    {reviewsCount.toLocaleString("pt-BR")} avaliações
                  </span>
                </>
              ) : (
                <span className="text-sm text-[#565959]">
                  Seja o primeiro a avaliar
                </span>
              )}
            </div>

            <p className="text-sm text-[#565959] font-medium">
              {mockSocialProof(product.slug)}
            </p>

            <Separator />

            <PriceTag price={product.price} slug={product.slug} size="lg" />

            <div className="text-xs text-[#0f1111]">
              Em até{" "}
              <strong className="font-semibold">
                10x {formatBRL(installment)}
              </strong>{" "}
              sem juros{" "}
              <button
                type="button"
                className="text-[#007185] hover:underline cursor-pointer ml-1"
              >
                Ver opções de pagamento
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3 sm:gap-2">
              {TRUST_ITEMS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center text-center gap-1 px-2"
                >
                  <Icon className="h-7 w-7 text-[#007185]" aria-hidden="true" />
                  <span className="text-[11px] text-[#565959] leading-tight">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            <p className="text-[#565959] text-sm">
              Vendido e entregue por{" "}
              <strong className="text-[#0f1111]">QaShop</strong>
            </p>

            <Tabs defaultValue="about">
              <TabsList className="bg-[#f7f8f8] border border-[#dddddd]">
                <TabsTrigger value="about">Sobre</TabsTrigger>
                <TabsTrigger value="specs">Detalhes técnicos</TabsTrigger>
              </TabsList>
              <TabsContent value="about" className="mt-3">
                <ul className="list-disc pl-5 space-y-1 text-sm text-[#0f1111]">
                  {bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="specs" className="mt-3">
                <ProductSpecsTable product={product} />
              </TabsContent>
            </Tabs>
          </div>
          <div>
            <BuyBox product={product} />
          </div>
        </div>

        <FrequentlyBoughtTogether product={product} />

        <section className={`mt-4 ${PAGE_PANEL_CLASS}`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0f1111]">
              Avaliações de clientes
            </h2>
            {token && eligibleOrderId && (
              <ReviewFormDialog
                productId={product.id}
                orderId={eligibleOrderId}
              />
            )}
          </div>
          <ReviewList productId={product.id} />
        </section>
      </PageContainer>

      <MobileBuyBar product={product} />
    </>
  );
}
