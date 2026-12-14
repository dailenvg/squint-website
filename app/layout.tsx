import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

/** Figtree, as in the app: one variable file, weights 400 to 700, served from the repo. */
const figtree = localFont({
  src: "./fonts/Figtree-Variable.woff2",
  weight: "400 700",
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://squintreview.com"),
  title: { default: "Squint", template: "%s · Squint" },
  description:
    "Visual review for websites and images. Drop a pin anywhere, leave a comment, and resolve it when it's done.",
};

export const viewport: Viewport = { themeColor: "#e7e7ea" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="min-h-dvh font-sans antialiased">
        <a
          href="#main"
          className="sr-only rounded-pill bg-brand px-5 py-3 font-semibold text-on-brand focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
