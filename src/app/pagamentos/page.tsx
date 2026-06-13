import { InfoPage } from "@/components/layout/info-page";
import { PaymentIcons } from "@/components/layout/payment-icons";

export default function PagamentosPage() {
  return (
    <InfoPage title="Métodos de pagamento">
      <p>
        No checkout da QaShop você pode simular pagamento com cartão de crédito,
        PIX ou boleto. A confirmação é processada pela API de demonstração —
        sem cobrança real.
      </p>
      <PaymentIcons className="my-4" />
      <p className="text-[#565959] text-xs">
        Bandeiras exibidas apenas como referência visual. Não há integração com
        gateways de pagamento.
      </p>
    </InfoPage>
  );
}
