"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_MAX_WIDTH_CLASS } from "@/lib/page-layout";

const SLIDES: Array<{
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  bg: string;
}> = [
  {
    title: "Black Friday QaShop",
    subtitle:
      "Use o cupom BLACKFRIDAY e ganhe R$ 50 de desconto em pedidos a partir de R$ 200.",
    cta: "Ver ofertas",
    href: "/products",
    bg: "from-[#131921] to-[#37475a]",
  },
  {
    title: "Bem-vindo à QaShop",
    subtitle:
      "Crie sua conta e ganhe 10% de desconto na primeira compra com o cupom WELCOME10.",
    cta: "Cadastre-se",
    href: "/register",
    bg: "from-[#232f3e] to-[#485769]",
  },
  {
    title: "Tecnologia em destaque",
    subtitle: "Os melhores produtos para devs, QAs e entusiastas.",
    cta: "Explorar",
    href: "/products?sort=-name",
    bg: "from-[#0f1111] to-[#232f3e]",
  },
];

/** Altura fixa — conteúdo alinhado ao topo para o CTA não ser cortado pelo overlap. */
const BANNER_HEIGHT_CLASS = "h-[180px] sm:h-[200px] md:h-[220px]";

export function HeroBanner() {
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => {
      setActive((a) => (a + 1) % SLIDES.length);
    }, 5000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const goPrev = () => setActive((a) => (a - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setActive((a) => (a + 1) % SLIDES.length);

  return (
    <section
      className={cn("relative w-full overflow-hidden", BANNER_HEIGHT_CLASS)}
      data-testid="hero-banner"
      aria-roledescription="carousel"
      aria-label="Destaques da loja"
    >
      {SLIDES.map((slide, i) => {
        const isActive = i === active;
        return (
          <div
            key={slide.title}
            className={cn(
              "absolute inset-0 bg-gradient-to-r text-white transition-opacity duration-500",
              slide.bg,
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none",
            )}
            aria-hidden={!isActive}
          >
            <div
              className={`mx-auto flex h-full ${SITE_MAX_WIDTH_CLASS} items-start px-4 pt-5 pb-10 sm:pt-6`}
            >
              <div className="max-w-lg">
                <h1 className="line-clamp-2 text-xl font-bold leading-tight sm:text-2xl md:text-3xl">
                  {slide.title}
                </h1>
                <p className="mt-1.5 line-clamp-2 text-sm text-gray-200 sm:text-base">
                  {slide.subtitle}
                </p>
                <Link
                  href={slide.href}
                  className="!text-[#0f1111] hover:!text-[#0f1111] mt-3 inline-flex items-center rounded-md bg-[#ffd814] px-5 py-1.5 text-sm font-medium hover:bg-[#f7ca00] sm:mt-4 sm:px-6 sm:py-2"
                  data-testid={isActive ? "hero-cta" : undefined}
                  tabIndex={isActive ? 0 : -1}
                >
                  {slide.cta}
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={goPrev}
        aria-label="Slide anterior"
        className="absolute left-2 top-1/2 z-20 -translate-y-1/2 cursor-pointer rounded-full bg-black/30 p-1 text-white hover:bg-black/50"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Próximo slide"
        className="absolute right-2 top-1/2 z-20 -translate-y-1/2 cursor-pointer rounded-full bg-black/30 p-1 text-white hover:bg-black/50"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Ir para slide ${i + 1}`}
            aria-current={i === active ? "true" : undefined}
            className={cn(
              "h-2 w-6 cursor-pointer rounded-full transition-colors",
              i === active ? "bg-white" : "bg-white/40 hover:bg-white/60",
            )}
          />
        ))}
      </div>
    </section>
  );
}
