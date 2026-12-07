"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { medusa, getProduct, isQuoteOnly } from "./medusa";
import { getCart } from "./cart";
import { getCustomer, getToken, isApproved } from "./auth";
import { ORDERING_ENABLED } from "./config";

const CART_COOKIE = "pharmint_cart_id";
const COUNTRY = "my";
const PAYMENT_PROVIDER = "pp_system_default"; // manual payment: invoice / agreed terms

export type ShippingOption = { id: string; name: string; amount?: number; calculated_price?: { calculated_amount?: number } };
export type Order = {
  id: string;
  display_id?: number;
  created_at?: string;
  status?: string;
  payment_status?: string;
  fulfillment_status?: string;
  currency_code: string;
  total?: number;
  item_subtotal?: number;
  shipping_total?: number;
  shipping_subtotal?: number;
  tax_total?: number;
  items?: { id: string; title?: string; product_title?: string; quantity: number; unit_price: number }[];
};
export type Quote = { id: string; status?: string; created_at?: string; draft_order?: { display_id?: number; total?: number; currency_code?: string } };

export async function listShippingOptions(cartId: string): Promise<ShippingOption[]> {
  try {
    const { shipping_options } = await medusa<{ shipping_options: ShippingOption[] }>(
      `/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`,
      { cache: "no-store" }
    );
    return shipping_options;
  } catch {
    return [];
  }
}

export async function listOrders(): Promise<Order[]> {
  const token = await getToken();
  if (!token) return [];
  try {
    const { orders } = await medusa<{ orders: Order[] }>("/store/orders?limit=20&order=-created_at", { token });
    return orders;
  } catch {
    return [];
  }
}

export async function getOrder(id: string): Promise<Order | null> {
  const token = await getToken();
  if (!token || !/^order_[A-Za-z0-9]+$/.test(id)) return null;
  try {
    const { order } = await medusa<{ order: Order }>(`/store/orders/${id}`, { token });
    return order;
  } catch {
    return null;
  }
}

export async function listQuotes(): Promise<Quote[]> {
  const token = await getToken();
  if (!token) return [];
  try {
    const { quotes } = await medusa<{ quotes: Quote[] }>("/store/quotes?limit=20", { token });
    return quotes ?? [];
  } catch {
    return [];
  }
}

// True when any line in the cart is a quote-only product. Checked on the server
// so a hand-built request cannot order a prescription medicine directly.
async function cartHasQuoteOnly(handles: (string | undefined)[]): Promise<boolean> {
  const products = await Promise.all(handles.filter(Boolean).map((h) => getProduct(h as string)));
  return products.some((p) => p && isQuoteOnly(p));
}

function text(formData: FormData, key: string, max = 200): string {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

export async function placeOrder(formData: FormData): Promise<void> {
  const [customer, token, cart] = await Promise.all([getCustomer(), getToken(), getCart()]);
  if (!ORDERING_ENABLED) redirect("/quote?cart=1");
  if (!customer || !token) redirect("/account?next=/checkout");
  if (!(await isApproved(customer))) redirect("/account?pending=1");
  if (!cart || !(cart.items ?? []).length) redirect("/cart");
  if (await cartHasQuoteOnly((cart.items ?? []).map((i) => i.product_handle))) redirect("/quote?cart=1");

  const address = {
    first_name: text(formData, "first_name", 80),
    last_name: text(formData, "last_name", 80),
    company: text(formData, "company", 120),
    address_1: text(formData, "address_1"),
    address_2: text(formData, "address_2"),
    city: text(formData, "city", 80),
    province: text(formData, "province", 80),
    postal_code: text(formData, "postal_code", 20),
    phone: text(formData, "phone", 40),
    country_code: COUNTRY,
  };
  const optionId = text(formData, "shipping_option", 80);
  if (!address.first_name || !address.address_1 || !address.city || !address.postal_code || !address.phone || !optionId) {
    redirect("/checkout?error=missing");
  }

  let orderId = "";
  try {
    await medusa(`/store/carts/${cart.id}`, {
      method: "POST",
      token,
      body: { email: customer.email, shipping_address: address, billing_address: address },
    });
    await medusa(`/store/carts/${cart.id}/shipping-methods`, { method: "POST", token, body: { option_id: optionId } });
    const { payment_collection } = await medusa<{ payment_collection: { id: string } }>("/store/payment-collections", {
      method: "POST",
      token,
      body: { cart_id: cart.id },
    });
    await medusa(`/store/payment-collections/${payment_collection.id}/payment-sessions`, {
      method: "POST",
      token,
      body: { provider_id: PAYMENT_PROVIDER },
    });
    const done = await medusa<{ type: string; order?: { id: string } }>(`/store/carts/${cart.id}/complete`, {
      method: "POST",
      token,
      body: {},
    });
    if (done.type === "order" && done.order) orderId = done.order.id;
  } catch (e) {
    console.error("placeOrder failed", e);
  }
  if (!orderId) redirect("/checkout?error=order");

  (await cookies()).delete(CART_COOKIE);
  revalidatePath("/", "layout");
  redirect(`/order/${orderId}?placed=1`);
}

export async function requestQuote(): Promise<void> {
  const [customer, token, cart] = await Promise.all([getCustomer(), getToken(), getCart()]);
  if (!customer || !token) redirect("/account?next=/quote?cart=1");
  if (!(await isApproved(customer))) redirect("/account?pending=1");
  if (!cart || !(cart.items ?? []).length) redirect("/cart");

  let ok = false;
  try {
    await medusa("/store/quotes", { method: "POST", token, body: { cart_id: cart.id }, timeoutMs: 12000 });
    ok = true;
  } catch (e) {
    console.error("requestQuote failed", e);
  }
  // If the backend refuses, fall back to the email request so the buyer is never stuck.
  if (!ok) redirect("/quote?cart=1&error=quote");

  (await cookies()).delete(CART_COOKIE);
  revalidatePath("/", "layout");
  redirect("/account?quote=sent");
}
