import type { Metadata } from "next";
import { CheckoutHeader } from "@/components/layout/checkout-header";

export const metadata: Metadata = {
  title: "Finalização da compra — QaShop",
};

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <CheckoutHeader />
      <div className="flex-1">{children}</div>
    </div>
  );
}
