import { InfoPage } from "@/components/layout/info-page";

export default function PrivacidadePage() {
  return (
    <InfoPage title="Política de privacidade">
      <p>
        Em ambiente de demonstração, a QaShop armazena apenas os dados necessários
        para autenticação, carrinho e pedidos (nome, e-mail e histórico de compras
        simulado).
      </p>
      <p>
        Não compartilhamos informações com terceiros. Para projetos locais, os
        dados ficam no banco SQLite da API em sua máquina.
      </p>
    </InfoPage>
  );
}
