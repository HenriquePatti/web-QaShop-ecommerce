import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { BackToTop } from "./back-to-top";
import { PaymentIcons } from "./payment-icons";
import { SITE_MAX_WIDTH_CLASS } from "@/lib/page-layout";

const COLUMNS: Array<{
  title: string;
  links: Array<{ label: string; href: string }>;
}> = [
  {
    title: "Conheça-nos",
    links: [
      { label: "Quem somos", href: "/sobre" },
      { label: "Sustentabilidade", href: "/sobre" },
      { label: "Política de privacidade", href: "/privacidade" },
      { label: "Termos de uso", href: "/termos" },
    ],
  },
  {
    title: "Ganhe dinheiro conosco",
    links: [
      { label: "Venda na QaShop", href: "/sobre" },
      { label: "Programa de afiliados", href: "/sobre" },
      { label: "Anuncie seus produtos", href: "/sobre" },
    ],
  },
  {
    title: "Pagamento e cartões",
    links: [
      { label: "Métodos de pagamento", href: "/pagamentos" },
      { label: "Cupons", href: "/products" },
      { label: "PIX", href: "/pagamentos" },
    ],
  },
  {
    title: "Deixe-nos ajudá-lo",
    links: [
      { label: "Sua conta", href: "/account" },
      { label: "Seus pedidos", href: "/account/orders" },
      { label: "Frete e prazos", href: "/ajuda" },
      { label: "Devoluções", href: "/ajuda" },
      { label: "Central de ajuda", href: "/ajuda" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto" data-testid="site-footer">
      <BackToTop />
      <div className="bg-[#232f3e] text-white">
        <div className={`mx-auto ${SITE_MAX_WIDTH_CLASS} grid grid-cols-2 gap-8 px-4 py-8 md:grid-cols-4`}>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-base font-semibold mb-3">{col.title}</h3>
              <ul className="space-y-2 text-sm text-gray-300">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="!text-gray-300 hover:!text-white hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-[#131a22] text-gray-300">
        <div className={`mx-auto ${SITE_MAX_WIDTH_CLASS} flex flex-col items-center gap-4 px-4 py-6`}>
          <Link
            href="/"
            className="!text-white hover:!text-white flex items-center gap-2"
          >
            <ShoppingBag className="h-6 w-6 text-[#ffd814]" />
            <span className="text-xl font-bold">QaShop</span>
          </Link>
          <PaymentIcons />
          <p className="text-xs text-gray-400 text-center">
            QaShop © 2026 — Projeto educacional para portfólio de QA. Não afiliado a marcas de varejo.
          </p>
        </div>
      </div>
    </footer>
  );
}
