"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { medusa, getProduct, isQuoteOnly, REGION_ID } from "./medusa";
import { ORDERING_ENABLED } from "./config";

const COOKIE = "pharmint_cart_id";

export type CartItem = {
  id: string;
  title?: string;
  product_title?: string;
  product_handle?: string;
  thumbnail?: string | null;
  quantity: number;
  unit_price: number;
};
export type Cart = { id: string; currency_code: string; completed_at?: string | null; items?: CartItem[] };

async function cartId(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

export async function getCart(): Promise<Cart | null> {
  const id = await cartId();
  if (!id) return null;
  try {
    const { cart } = await medusa<{ cart: Cart }>(`/store/carts/${id}`, { cache: "no-store" });
    // A cart that has become an order can no longer be changed: treat it as gone.
    return cart.completed_at ? null : cart;
  } catch {
    // The cart was completed or no longer exists: start fresh next time.
    return null;
  }
}

export async function cartCount(): Promise<number> {
  const cart = await getCart();
  return (cart?.items ?? []).reduce((n, i) => n + i.quantity, 0);
}

async function ensureCart(fresh = false): Promise<string> {
  const existing = fresh ? null : await getCart();
  if (existing) return existing.id;
  const { cart } = await medusa<{ cart: Cart }>(`/store/carts`, {
    method: "POST",
    body: { region_id: REGION_ID },
    cache: "no-store",
  });
  (await cookies()).set(COOKIE, cart.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
  return cart.id;
}

export async function addToCart(formData: FormData): Promise<void> {
  const handle = String(formData.get("handle") ?? "");
  const quantity = Math.max(1, Math.min(9999, Number(formData.get("quantity") ?? 1) || 1));

  // Look the product up again on the server: the form values are not trusted.
  const product = await getProduct(handle);
  const variant = product?.variants?.[0];
  if (!product || !variant) redirect("/store");
  // With ordering on, quote-only products cannot go in the cart. With it off, the cart is
  // only a list for a quote request, so anything can be added.
  if (ORDERING_ENABLED && isQuoteOnly(product)) redirect(`/quote?product=${encodeURIComponent(product.handle)}`);

  const add = async (cartId: string) =>
    medusa(`/store/carts/${cartId}/line-items`, {
      method: "POST",
      body: { variant_id: variant.id, quantity },
      cache: "no-store",
    });
  try {
    await add(await ensureCart());
  } catch {
    // The stored cart could not take the item (for example it was already ordered): start a new one.
    await add(await ensureCart(true));
  }
  revalidatePath("/", "layout");
  redirect("/cart");
}

export async function updateItem(formData: FormData): Promise<void> {
  const id = await cartId();
  const lineId = String(formData.get("line_id") ?? "");
  const quantity = Math.max(1, Math.min(9999, Number(formData.get("quantity") ?? 1) || 1));
  if (!id || !lineId) return;
  await medusa(`/store/carts/${id}/line-items/${lineId}`, {
    method: "POST",
    body: { quantity },
    cache: "no-store",
  });
  revalidatePath("/", "layout");
}

export async function removeItem(formData: FormData): Promise<void> {
  const id = await cartId();
  const lineId = String(formData.get("line_id") ?? "");
  if (!id || !lineId) return;
  await medusa(`/store/carts/${id}/line-items/${lineId}`, { method: "DELETE", cache: "no-store" });
  revalidatePath("/", "layout");
}
