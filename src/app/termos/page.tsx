import { InfoPage } from "@/components/layout/info-page";

export default function TermosPage() {
  return (
    <InfoPage title="Termos de uso">
      <p>
        O uso da QaShop é restrito a fins educacionais e de portfólio de QA.
        Preços, fretes, prazos de entrega e métodos de pagamento exibidos na
        interface são simulados.
      </p>
      <p>
        Não realize transações financeiras reais neste ambiente. O fluxo de
        checkout confirma pedidos apenas contra a API de demonstração.
      </p>
    </InfoPage>
  );
}
