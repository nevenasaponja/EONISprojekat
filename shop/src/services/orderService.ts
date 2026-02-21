import api from "../lib/api";

export type OrderItemOutDto = {
  productId: number;
  naziv: string;
  kolicina: number;
  cenaPoKomadu: number;
  slikaUrl?: string;
};

export type OrderOutDto = {
  id: number;
  datumKreiranja: string;
  status: string;
  ukupnaCena: number;
  stripePaymentIntentId?: string;
  stavke: OrderItemOutDto[];
};

export type CheckoutResponseDto = {
  orderId: number;
  clientSecret: string;
  amountInCents: number;
  currency: string;
};

// ---- Customer ----
export async function checkoutOrder(): Promise<CheckoutResponseDto> {
  const { data } = await api.post<CheckoutResponseDto>("/api/orders/checkout");
  return data;
}

export async function getMyOrders(): Promise<OrderOutDto[]> {
  const { data } = await api.get<OrderOutDto[]>("/api/orders/my");
  return data;
}

// ---- Admin ----
export async function getAllOrders(): Promise<OrderOutDto[]> {
  const { data } = await api.get<OrderOutDto[]>("/api/orders");
  return data;
}

export async function updateOrderStatus(orderId: number, value: string) {
  await api.put(`/api/orders/${orderId}/status?value=${value}`);
}
