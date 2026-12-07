"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { medusa } from "./medusa";

const TOKEN_COOKIE = "pharmint_token";
const CART_COOKIE = "pharmint_cart_id";

export type Customer = {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  company_name?: string | null;
  phone?: string | null;
};

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

export async function getCustomer(): Promise<Customer | null> {
  const token = await getToken();
  if (!token) return null;
  try {
    const { customer } = await medusa<{ customer: Customer }>("/store/customers/me", { token });
    return customer;
  } catch {
    return null;
  }
}

async function saveToken(token: string): Promise<void> {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

// Attach the visitor's cart to the customer who has just signed in.
async function claimCart(token: string): Promise<void> {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return;
  try {
    await medusa(`/store/carts/${cartId}/customer`, { method: "POST", token, body: {} });
  } catch {
    // The cart still works without an owner; checkout sets the email again.
  }
}

function text(formData: FormData, key: string, max = 200): string {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

// Only allow redirects back into this site.
function safeNext(value: string): string {
  return /^\/my(\/[\w\-/?=&%.]*)?$/.test(value) ? value : "/my/account";
}

export async function login(formData: FormData): Promise<void> {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(text(formData, "next", 300));
  if (!email || !password) redirect("/my/account?error=missing");

  let token = "";
  try {
    const res = await medusa<{ token: string }>("/auth/customer/emailpass", {
      method: "POST",
      body: { email, password },
      cache: "no-store",
    });
    token = res.token;
  } catch {
    redirect("/my/account?error=login");
  }
  await saveToken(token);
  await claimCart(token);
  revalidatePath("/my", "layout");
  redirect(next);
}

export async function register(formData: FormData): Promise<void> {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const profile = {
    email,
    first_name: text(formData, "first_name", 80),
    last_name: text(formData, "last_name", 80),
    company_name: text(formData, "company_name", 120),
    phone: text(formData, "phone", 40),
  };
  if (!email || !profile.first_name || !profile.company_name) redirect("/my/account?mode=register&error=missing");
  if (password.length < 8) redirect("/my/account?mode=register&error=password");

  let token = "";
  try {
    const reg = await medusa<{ token: string }>("/auth/customer/emailpass/register", {
      method: "POST",
      body: { email, password },
      cache: "no-store",
    });
    await medusa("/store/customers", { method: "POST", token: reg.token, body: profile });
    // The registration token cannot be used as a session: sign in to get a full one.
    const res = await medusa<{ token: string }>("/auth/customer/emailpass", {
      method: "POST",
      body: { email, password },
      cache: "no-store",
    });
    token = res.token;
  } catch {
    redirect("/my/account?mode=register&error=register");
  }
  await saveToken(token);
  await claimCart(token);
  revalidatePath("/my", "layout");
  redirect("/my/account?welcome=1");
}

export async function logout(): Promise<void> {
  const jar = await cookies();
  jar.delete(TOKEN_COOKIE);
  // The cart belonged to the signed-in customer: start a fresh one.
  jar.delete(CART_COOKIE);
  revalidatePath("/my", "layout");
  redirect("/my");
}

// Ask the backend to email a reset link. The answer is the same whether or not the
// address has an account, so the form cannot be used to find out who is registered.
export async function requestPasswordReset(formData: FormData): Promise<void> {
  const email = text(formData, "email").toLowerCase();
  if (email) {
    try {
      await medusa("/auth/customer/emailpass/reset-password", {
        method: "POST",
        body: { identifier: email },
        cache: "no-store",
      });
    } catch {
      // Deliberately silent: see above.
    }
  }
  redirect("/my/account/reset?sent=1");
}

export async function resetPassword(formData: FormData): Promise<void> {
  const email = text(formData, "email").toLowerCase();
  const token = text(formData, "token", 2000);
  const password = String(formData.get("password") ?? "");
  const back = `/my/account/reset?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
  if (password.length < 8) redirect(`${back}&error=password`);

  let ok = false;
  try {
    await medusa("/auth/customer/emailpass/update", { method: "POST", token, body: { email, password } });
    ok = true;
  } catch {
    ok = false;
  }
  redirect(ok ? "/my/account?reset=1" : `${back}&error=reset`);
}
