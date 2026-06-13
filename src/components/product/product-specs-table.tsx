import type { Product } from "@/types/api";

interface ProductSpecsTableProps {
  product: Product;
}

/** Detalhes técnicos derivados dos campos reais da API. */
export function ProductSpecsTable({ product }: ProductSpecsTableProps) {
  const rows: Array<{ label: string; value: string }> = [
    { label: "Nome", value: product.name },
    { label: "Categoria", value: product.category?.name ?? "—" },
    { label: "Preço", value: `R$ ${product.price.toFixed(2)}` },
    { label: "Estoque", value: String(product.stock) },
    { label: "Status", value: product.active ? "Ativo" : "Inativo" },
    { label: "SKU", value: product.id.slice(0, 12) },
  ];

  return (
    <div className="overflow-x-auto" data-testid="product-specs">
      <table className="w-full text-sm border border-[#dddddd]">
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.label}
              className={i % 2 === 0 ? "bg-[#f7f8f8]" : "bg-white"}
            >
              <th className="text-left font-semibold text-[#0f1111] px-3 py-2 w-1/3 border-r border-[#dddddd]">
                {row.label}
              </th>
              <td className="px-3 py-2 text-[#0f1111]">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
