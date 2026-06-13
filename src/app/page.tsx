import { HeroBanner } from "@/components/home/hero-banner";
import { DepartmentWidgets, DealsSection } from "@/components/home/department-widgets";
import { ProductCarousel } from "@/components/home/product-carousel";
import { PaginatedProductSection } from "@/components/home/paginated-product-section";
import { LoginBanner } from "@/components/home/login-banner";
import { PageContainer } from "@/components/layout/page-container";
import {
  HOME_BESTSELLERS_PARAMS,
  HOME_RECOMMENDED_PARAMS,
} from "@/lib/home-catalog";

export default function Home() {
  return (
    <div data-testid="home-page">
      <LoginBanner />
      <HeroBanner />
      <PageContainer className="-mt-8 relative z-10 space-y-4 py-4 pb-10">
        <DepartmentWidgets />
        <DealsSection />
        <ProductCarousel
          title="Mais vendidos"
          href="/products?category=eletronicos&sort=-price"
          params={HOME_BESTSELLERS_PARAMS}
          testId="carousel-bestsellers"
        />
        <ProductCarousel
          title="Recomendados para você"
          href="/products?category=casa-e-cozinha&sort=-createdAt"
          params={HOME_RECOMMENDED_PARAMS}
          testId="carousel-recommended"
        />
        <PaginatedProductSection />
      </PageContainer>
    </div>
  );
}
