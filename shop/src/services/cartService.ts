// src/services/cartService.ts
import api from "../lib/api";


export type CartItemDto = {
  proizvodId: number;
  naziv: string;
  slikaUrl?: string | null;
  cenaPoKomadu: number;
  kolicina: number;
  maxNaStanju: number;
};

export type CartDto = {
  stavke: CartItemDto[];
  ukupno: number;
};

export type CartAddDto = {
  proizvodId: number;
  kolicina: number; // >= 1
};

export type CartUpdateDto = {
  kolicina: number; // >= 1
};

/** GET /api/cart */
export async function getCart(): Promise<CartDto> {
  const { data } = await api.get<CartDto>("/api/cart");
  return data;
}

/** POST /api/cart/items */
export async function addToCart(productId: number, qty: number) {
  const body: CartAddDto = { proizvodId: productId, kolicina: qty };
  const { data } = await api.post<CartDto>("/api/cart/items", body);
  return data;
}
/** alias, ako ti negdje treba staro ime */
export const cartAdd = (dto: CartAddDto) =>
  api.post<CartDto>("/api/cart/items", dto);

/** PUT /api/cart/items/{productId} */
export async function updateQty(productId: number, qty: number) {
  const body: CartUpdateDto = { kolicina: qty };
  const { data } = await api.put<CartDto>(
    `/api/cart/items/${productId}`,
    body
  );
  return data;
}

/** DELETE /api/cart/items/{productId} */
export async function removeFromCart(productId: number) {
  const { data } = await api.delete<CartDto>(`/api/cart/items/${productId}`);
  return data;
}

/** DELETE /api/cart  (ocisti cijelu korpu) */
export async function clearCart() {
  await api.delete("/api/cart");
}
/** alias zbog ranijeg koda */
export const cartClear = clearCart;
