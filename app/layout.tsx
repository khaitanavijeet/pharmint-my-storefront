import type { Metadata } from "next";
import "./globals.css";
import { t } from "@/lib/strings";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://pharmint.my"),
  // The site name is appended once, here and nowhere else.
  title: { default: `${t.siteTitle} | ${t.siteName}`, template: `%s | ${t.siteName}` },
  description: t.siteDescription,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body>{children}</body>
    </html>
  );
}
