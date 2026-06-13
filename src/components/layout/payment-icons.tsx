/** Ícones estáticos de métodos de pagamento — apenas visual, sem integração. */
export function PaymentIcons({ className = "" }: { className?: string }) {
  const methods = [
    { label: "Visa", color: "#1a1f71" },
    { label: "Mastercard", color: "#eb001b" },
    { label: "Pix", color: "#32bcad" },
    { label: "Boleto", color: "#565959" },
  ];

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 ${className}`}
      aria-label="Métodos de pagamento aceitos"
      data-testid="payment-icons"
    >
      {methods.map((m) => (
        <span
          key={m.label}
          className="rounded border border-[#dddddd] bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide"
          style={{ color: m.color }}
        >
          {m.label}
        </span>
      ))}
    </div>
  );
}
