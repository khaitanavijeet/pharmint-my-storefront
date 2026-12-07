import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.SITE_URL ?? "https://pharmint.my").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/my/cart", "/my/checkout", "/my/account", "/my/order", "/my/quote", "/my/search"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
