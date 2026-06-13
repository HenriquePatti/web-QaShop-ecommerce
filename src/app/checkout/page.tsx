"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Price } from "@/components/product/price";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useCart, useUpdateCartItem, useValidateCoupon } from "@/hooks/use-cart";
import { useCreateOrder, usePayOrder } from "@/hooks/use-orders";
import { ApiError } from "@/lib/api";
import { formatBRL, productImage } from "@/lib/format";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { estimateDelivery } from "@/lib/delivery";

const addressSchema = z.object({
  fullName: z.string().min(1, "Informe o nome completo"),
  zip: z.string().min(8, "CEP precisa ter 8 dígitos").max(9),
  street: z.string().min(1, "Informe a rua"),
  number: z.string().min(1, "Informe o número"),
  complement: z.string().optional(),
  neighborhood: z.string().min(1, "Informe o bairro"),
  city: z.string().min(1, "Informe a cidade"),
  state: z.string().min(2, "UF").max(2, "UF"),
});
type AddressForm = z.infer<typeof addressSchema>;

type Payment = "credit" | "pix" | "boleto";
const PAYMENT_LABEL: Record<Payment, string> = {
  credit: "Cartão Visa terminado em 1067",
  pix: "PIX",
  boleto: "Boleto bancário",
};

interface AppliedCoupon {
  code: string;
  discount: number;
  finalValue: number;
}

/**
 * Lê o cupom persistido em sessionStorage. O cart-page só guarda `{ code }`
 * para garantir que o desconto seja sempre revalidado contra o subtotal
 * atual aqui no checkout (vide useEffect mais abaixo).
 */
function readPersistedCouponCode(): string | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem("qashop-coupon");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { code?: string };
    return parsed.code ?? null;
  } catch {
    return null;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { authReady, isAuthenticated, user } = useAuthReady();
  const { data: cart, isLoading, isFetching } = useCart();
  const updateItem = useUpdateCartItem();
  const createOrder = useCreateOrder();
  const payOrder = usePayOrder();
  const validateCoupon = useValidateCoupon();

  const [editingAddress, setEditingAddress] = useState(false);
  const [editedAddress, setEditedAddress] = useState<AddressForm | null>(null);
  const [payment, setPayment] = useState<Payment>("credit");
  const [editingPayment, setEditingPayment] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  // Evita revalidar o mesmo (code, subtotal) duas vezes — o efeito roda quando
  // o subtotal muda (ex.: usuário diminui quantidade aqui no checkout) mas
  // não queremos disparar uma chamada por re-render.
  const lastValidatedRef = useRef<string | null>(null);

  // Endereço efetivo: o que o usuário editou (se editou) ou o mock derivado
  // do user logado. Tudo no render — sem useEffect+setState.
  const address = useMemo<AddressForm | null>(() => {
    if (editedAddress) return editedAddress;
    if (!user) return null;
    return {
      fullName: user.name,
      zip: "01000-000",
      street: "Av. Paulista",
      number: "1000",
      complement: "Apto 101",
      neighborhood: "Bela Vista",
      city: "São Paulo",
      state: "SP",
    };
  }, [user, editedAddress]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: address ?? undefined,
  });

  const subtotal = cart?.subtotal ?? 0;
  const total = useMemo(
    () => (coupon ? coupon.finalValue : subtotal),
    [coupon, subtotal],
  );

  // Revalida o cupom contra o subtotal ATUAL do carrinho. O cart-page só
  // persiste `{ code }`; aqui (re)calculamos `discount`/`finalValue`. Se
  // ficou inválido (ex.: usuário removeu itens e o subtotal caiu abaixo do
  // mínimo do cupom), descarta silenciosamente — com toast informativo —
  // e o checkout segue sem desconto.
  useEffect(() => {
    if (!authReady || !cart || subtotal <= 0) return;
    const code = readPersistedCouponCode();
    if (!code) return;
    const fingerprint = `${code}@${subtotal.toFixed(2)}`;
    if (lastValidatedRef.current === fingerprint) return;
    lastValidatedRef.current = fingerprint;

    validateCoupon.mutate(
      { code, orderValue: subtotal },
      {
        onSuccess: (result) => {
          if (result.valid) {
            setCoupon({
              code,
              discount: result.discount,
              finalValue: result.finalValue,
            });
          } else {
            setCoupon(null);
            sessionStorage.removeItem("qashop-coupon");
            toast.info(`O cupom ${code} não é mais aplicável e foi removido.`);
          }
        },
        onError: () => {
          // Falha de rede — não derruba o checkout, mas também não aplica
          // um desconto possivelmente errado.
          setCoupon(null);
        },
      },
    );
    // `validateCoupon` é uma referência estável da mutation; não inclua para
    // evitar loops por shallow inequality.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, cart, subtotal]);

  // Estimativa de entrega — usa o slug do PRIMEIRO item para a frase
  const firstItemSlug = cart?.items[0]?.product.slug ?? "";
  const delivery = useMemo(
    () => (firstItemSlug ? estimateDelivery(firstItemSlug) : null),
    [firstItemSlug],
  );

  const onAddressSubmit = (data: AddressForm) => {
    setEditedAddress(data);
    setEditingAddress(false);
  };

  const handleFinalize = async () => {
    if (!address) return;
    const shippingAddress = `${address.fullName} — ${address.street}, ${address.number}${address.complement ? ` (${address.complement})` : ""} - ${address.neighborhood}, ${address.city}/${address.state} - CEP ${address.zip}`;
    try {
      const order = await createOrder.mutateAsync({
        shippingAddress,
        couponCode: coupon?.code,
      });
      try {
        await payOrder.mutateAsync(order.id);
      } catch {
        toast.warning(
          "Pedido criado, mas o pagamento mock falhou. Você pode pagar pela tela do pedido.",
        );
      }
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("qashop-coupon");
      }
      toast.success("Pedido criado e pago!");
      router.push(`/account/orders/${order.id}`);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao finalizar pedido";
      toast.error(msg);
    }
  };

  if (!authReady || isLoading || isFetching) {
    return (
      <div className="mx-auto max-w-5xl px-3 py-6">
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center bg-white border border-[#dddddd] rounded-md mt-6">
        <h1 className="text-2xl font-bold">
          Faça login para finalizar a compra
        </h1>
        <Button asChild variant="amazonYellow" className="mt-4">
          <Link href="/login?redirect=/checkout">Faça login</Link>
        </Button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center bg-white border border-[#dddddd] rounded-md mt-6">
        <h1 className="text-2xl font-bold">Seu carrinho está vazio</h1>
        <Button asChild variant="amazonYellow" className="mt-4">
          <Link href="/products">Buscar produtos</Link>
        </Button>
      </div>
    );
  }

  const installment = total / 1;

  return (
    <div className="mx-auto max-w-6xl px-3 py-6" data-testid="checkout-page">
      <h1 className="text-2xl sm:text-3xl font-medium text-[#0f1111] border-b border-[#dddddd] pb-3 mb-4">
        Finalizar compra
      </h1>

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Esquerda: cards empilhados */}
        <div className="min-w-0 space-y-3">
          {/* Card 1: Endereço */}
          <section
            className="bg-white border border-[#dddddd] rounded-md p-5"
            data-testid="checkout-step-1"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex gap-2">
                <span className="text-[#007185] font-bold">1</span>
                <h2 className="font-bold text-base text-[#0f1111]">
                  {editingAddress
                    ? "Edite seu endereço de entrega"
                    : `Entrega para ${address?.fullName ?? "—"}`}
                </h2>
              </div>
              {!editingAddress && address && (
                <button
                  type="button"
                  className="text-[#007185] hover:underline cursor-pointer text-sm"
                  onClick={() => setEditingAddress(true)}
                >
                  Alterar
                </button>
              )}
            </div>

            {editingAddress ? (
              <form
                onSubmit={handleSubmit(onAddressSubmit)}
                className="grid grid-cols-1 sm:grid-cols-6 gap-3 mt-3"
                data-testid="address-form"
              >
                <div className="sm:col-span-6">
                  <Label htmlFor="fullName">Nome completo</Label>
                  <Input id="fullName" {...register("fullName")} data-testid="address-fullName" />
                  {errors.fullName && (
                    <p className="text-xs text-[#b12704] mt-1">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="zip">CEP</Label>
                  <Input id="zip" placeholder="00000-000" {...register("zip")} data-testid="address-zip" />
                  {errors.zip && (
                    <p className="text-xs text-[#b12704] mt-1">{errors.zip.message}</p>
                  )}
                </div>
                <div className="sm:col-span-3">
                  <Label htmlFor="street">Rua</Label>
                  <Input id="street" {...register("street")} data-testid="address-street" />
                  {errors.street && (
                    <p className="text-xs text-[#b12704] mt-1">{errors.street.message}</p>
                  )}
                </div>
                <div className="sm:col-span-1">
                  <Label htmlFor="number">Número</Label>
                  <Input id="number" {...register("number")} data-testid="address-number" />
                  {errors.number && (
                    <p className="text-xs text-[#b12704] mt-1">{errors.number.message}</p>
                  )}
                </div>
                <div className="sm:col-span-3">
                  <Label htmlFor="complement">Complemento (opcional)</Label>
                  <Input id="complement" {...register("complement")} data-testid="address-complement" />
                </div>
                <div className="sm:col-span-3">
                  <Label htmlFor="neighborhood">Bairro</Label>
                  <Input id="neighborhood" {...register("neighborhood")} data-testid="address-neighborhood" />
                  {errors.neighborhood && (
                    <p className="text-xs text-[#b12704] mt-1">{errors.neighborhood.message}</p>
                  )}
                </div>
                <div className="sm:col-span-4">
                  <Label htmlFor="city">Cidade</Label>
                  <Input id="city" {...register("city")} data-testid="address-city" />
                  {errors.city && (
                    <p className="text-xs text-[#b12704] mt-1">{errors.city.message}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="state">UF</Label>
                  <Input id="state" maxLength={2} {...register("state")} data-testid="address-state" />
                  {errors.state && (
                    <p className="text-xs text-[#b12704] mt-1">{errors.state.message}</p>
                  )}
                </div>
                <div className="sm:col-span-6 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingAddress(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="amazonYellow"
                    data-testid="address-continue"
                  >
                    Usar este endereço
                  </Button>
                </div>
              </form>
            ) : address ? (
              <p className="text-sm text-[#0f1111] mt-2 break-words">
                {address.street}, {address.number}
                {address.complement ? ` - ${address.complement}` : ""} —{" "}
                {address.neighborhood}, {address.city}/{address.state} — CEP{" "}
                {address.zip}
                <br />
                <button
                  type="button"
                  className="text-[#007185] hover:underline cursor-pointer text-sm"
                >
                  Adicionar instruções de entrega
                </button>
              </p>
            ) : null}
          </section>

          {/* Card 2: Pagamento */}
          <section
            className="bg-white border border-[#dddddd] rounded-md p-5"
            data-testid="payment-step"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex gap-2">
                <span className="text-[#007185] font-bold">2</span>
                <h2 className="font-bold text-base text-[#0f1111]">
                  Pagando com {PAYMENT_LABEL[payment]}
                </h2>
              </div>
              <button
                type="button"
                className="text-[#007185] hover:underline cursor-pointer text-sm"
                onClick={() => setEditingPayment((v) => !v)}
              >
                {editingPayment ? "Pronto" : "Alterar"}
              </button>
            </div>

            {editingPayment && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                {(
                  [
                    { value: "credit", label: "Cartão de crédito" },
                    { value: "pix", label: "PIX" },
                    { value: "boleto", label: "Boleto" },
                  ] as Array<{ value: Payment; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setPayment(opt.value);
                      setEditingPayment(false);
                    }}
                    className={`border rounded-md px-4 py-3 text-left cursor-pointer ${
                      payment === opt.value
                        ? "border-[#e77600] ring-2 ring-[#ffd000] bg-[#fffbf5]"
                        : "border-[#dddddd] hover:bg-[#f7f8f8]"
                    }`}
                    data-testid={`payment-${opt.value}`}
                  >
                    <div className="font-medium">{opt.label}</div>
                    <div className="text-xs text-[#565959]">Mock</div>
                  </button>
                ))}
              </div>
            )}

            <div className="text-sm text-[#0f1111] mt-3 space-y-1">
              <p>
                <span className="text-[#565959]">Escolha em quantas vezes parcelar:</span>{" "}
                <strong>1x de {formatBRL(total)}</strong> sem juros
              </p>
              <button
                type="button"
                className="text-[#007185] hover:underline cursor-pointer text-sm"
              >
                Usar um cupom de desconto ou vale-presente
              </button>
            </div>
          </section>

          {/* Card 3: Itens / Revisão */}
          <section
            className="bg-white border border-[#dddddd] rounded-md p-5"
            data-testid="review-step"
          >
            <div className="flex items-start gap-2">
              <span className="text-[#007185] font-bold">3</span>
              <div className="flex-1">
                <h2 className="font-bold text-base text-[#0f1111]">
                  Revisar itens e envio
                </h2>
                {delivery && (
                  <p className="text-[#007600] text-sm mt-0.5">
                    Chega <strong>{delivery.dateLabel}</strong>.{" "}
                    <span className="text-[#0f1111]">
                      Caso você compre dentro de{" "}
                      <strong>{delivery.timeWindow}</strong>.
                    </span>
                  </p>
                )}
              </div>
            </div>

            <ul className="space-y-4 mt-4" data-testid="review-items">
              {cart.items.map((it) => (
                <li
                  key={it.id}
                  className="flex flex-col gap-2 border-t border-[#eaeded] pt-4 sm:flex-row sm:gap-3"
                >
                  <Link
                    href={`/products/${it.product.slug}`}
                    className="shrink-0"
                  >
                    <ProductListingImage
                      src={productImage(it.product, 200)}
                      alt={it.product.name}
                      variant="thumb-md"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${it.product.slug}`}
                      className="!text-[#0f1111] hover:!text-[#c7511f] text-sm font-medium line-clamp-2"
                    >
                      {it.product.name}
                    </Link>
                    <p className="text-[#007600] text-xs mt-1">Em estoque</p>
                    <p className="text-xs text-[#565959]">
                      Vendido por <span className="text-[#007185]">QaShop</span>
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateItem.mutate({
                            productId: it.productId,
                            quantity: Math.max(0, it.quantity - 1),
                          })
                        }
                        className="border border-[#dddddd] px-2 rounded-l hover:bg-[#f7f8f8] cursor-pointer"
                        aria-label="Diminuir"
                      >
                        −
                      </button>
                      <span className="border-y border-[#dddddd] px-3 text-sm">
                        {it.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem.mutate({
                            productId: it.productId,
                            quantity: it.quantity + 1,
                          })
                        }
                        className="border border-[#dddddd] px-2 rounded-r hover:bg-[#f7f8f8] cursor-pointer"
                        aria-label="Aumentar"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <Price value={it.lineTotal ?? 0} size="md" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Direita: Sidebar resumo (sticky) */}
        <aside className="bg-white border border-[#dddddd] rounded-md p-4 sm:p-5 h-fit w-full self-start space-y-3 sticky top-6 shrink-0">
          <Button
            type="button"
            variant="amazonYellow"
            className="h-auto min-h-9 w-full rounded-full px-3 py-2 text-sm font-medium whitespace-normal leading-tight"
            onClick={handleFinalize}
            disabled={createOrder.isPending || payOrder.isPending || !address}
            data-testid="finalize-order-button"
          >
            {createOrder.isPending || payOrder.isPending
              ? "Processando..."
              : payment === "credit"
                ? "Confirmar pedido com cartão 1067"
                : `Confirmar pedido (${PAYMENT_LABEL[payment]})`}
          </Button>
          <p className="text-[11px] text-[#565959]">
            Ao fazer seu pedido, você concorda com as Condições de Uso e a
            Notificação de Privacidade da QaShop.
          </p>

          <div className="border-t border-[#dddddd] pt-3 space-y-1 text-sm">
            <h3 className="font-bold text-[#0f1111] mb-1">Resumo do pedido</h3>
            <div className="flex justify-between">
              <span>Itens:</span>
              <Price value={subtotal} size="sm" />
            </div>
            <div className="flex justify-between">
              <span>Frete:</span>
              <span className="text-[#007600] font-medium">R$ 0,00</span>
            </div>
            {coupon && coupon.discount > 0 && (
              <div className="flex justify-between text-[#007600]">
                <span>Desconto ({coupon.code}):</span>
                <span>− <Price value={coupon.discount} size="sm" /></span>
              </div>
            )}
          </div>

          <div className="flex justify-between border-t border-[#dddddd] pt-2 text-base">
            <strong className="text-[#b12704]">Total do pedido:</strong>
            <strong className="text-[#b12704]">
              <Price value={total} size="md" />
            </strong>
          </div>
          <p className="text-xs text-[#565959]">
            Em 1x de {formatBRL(installment)} sem juros.{" "}
            <button
              type="button"
              className="text-[#007185] hover:underline cursor-pointer"
            >
              Alterar
            </button>
          </p>
        </aside>
      </div>
    </div>
  );
}
