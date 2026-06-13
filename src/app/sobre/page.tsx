import { InfoPage } from "@/components/layout/info-page";

export default function SobrePage() {
  return (
    <InfoPage title="Quem somos">
      <p>
        A QaShop é um marketplace educacional criado para prática de testes de
        software. O catálogo, carrinho, pedidos e cupons consomem uma API REST
        real — ideal para exercícios manuais e automação futura.
      </p>
      <p>
        Este projeto não é afiliado a nenhuma marca de varejo. O layout segue
        padrões comuns de e-commerce apenas como referência de UX.
      </p>
    </InfoPage>
  );
}
