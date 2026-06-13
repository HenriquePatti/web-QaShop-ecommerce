import { API_URL } from "@/lib/env";

interface ApiLoadFallbackProps {
  label: string;
}

export function ApiLoadFallback({ label }: ApiLoadFallbackProps) {
  return (
    <div
      className="bg-white border border-[#dddddd] rounded-md p-4 text-sm text-[#b12704]"
      role="alert"
      data-testid="api-load-error"
    >
      Não foi possível carregar {label}. Confirme que a API está rodando em{" "}
      <code className="text-xs bg-[#f3f3f3] px-1 rounded">{API_URL}</code>{" "}
      (Terminal 1:{" "}
      <code className="text-xs bg-[#f3f3f3] px-1 rounded">npm run dev</code>{" "}
      em{" "}
      <code className="text-xs bg-[#f3f3f3] px-1 rounded">
        api-QaShop-ecommerce
      </code>
      ).
    </div>
  );
}
