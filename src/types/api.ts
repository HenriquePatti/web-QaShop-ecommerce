/**
 * Tipos espelhando as respostas da API api-QaShop-ecommerce.
 * Veja prisma/schema.prisma e os controllers para acompanhar mudanças.
 */

export type Role = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  active: boolean;
  /** URL absoluta (CDN) da imagem do produto. Pode ser `null` para itens sem imagem cadastrada. */
  imageUrl?: string | null;
  categoryId: string;
  category?: Category;
  createdAt: string;
  updatedAt: string;
  /** Presente em GET /products e GET /products/:slug */
  avgRating?: number | null;
  /** Presente em GET /products e GET /products/:slug */
  reviewsCount?: number;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
  product: Product;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CouponType = "PERCENTAGE" | "FIXED";

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  perUserLimit: number;
  validFrom: string;
  validUntil: string;
  active: boolean;
}

export interface CouponValidationResult {
  valid: boolean;
  discount: number;
  finalValue: number;
  reason?: string;
  reasonCode?: string;
  coupon?: Coupon | null;
}

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELED";

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  total: number;
  couponCode: string | null;
  shippingAddress: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  canceledAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  user?: { id: string; name: string; email: string };
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  orderId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; name: string };
}

/** Resposta de GET /users/me/stats. */
export interface UserStats {
  ordersCount: number;
  deliveredCount: number;
  totalSpent: number;
  /** `true` quando o usuário ainda não fez nenhum pedido. */
  isFirstPurchase: boolean;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
