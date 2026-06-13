import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";

export default function AjudaPage() {
  return (
    <InfoPage title="Central de ajuda">
      <h2 className="text-base font-bold">Perguntas frequentes</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Como faço login?</strong> — Use as credenciais do seed da API
          ou cadastre-se em{" "}
          <Link href="/register">/register</Link>.
        </li>
        <li>
          <strong>O carrinho exige autenticação?</strong> — Sim. Faça login antes
          de adicionar itens.
        </li>
        <li>
          <strong>Como aplicar cupons?</strong> — Na página do carrinho, informe
          códigos como WELCOME10 ou BLACKFRIDAY (conforme regras da API).
        </li>
        <li>
          <strong>O frete é real?</strong> — Não. Estimativas de entrega são
          visuais para treino de QA.
        </li>
      </ul>
      <p>
        Dúvidas sobre a API: consulte o repositório{" "}
        <code>api-QaShop-ecommerce</code> no GitHub.
      </p>
    </InfoPage>
  );
}
