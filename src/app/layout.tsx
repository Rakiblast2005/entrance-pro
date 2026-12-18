import "katex/dist/katex.min.css";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

import { CookieBanner } from "@/components/cookie-banner";
export const metadata: Metadata = {
  title: { default: "ENTRANCE PRO â€“ AI University Exam Preparation", template: "%s Â· ENTRANCE PRO" },
  description: "Prepare for national, state and university engineering entrance examinations and get admission guidance across India.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-card focus:p-2">Skip to content</a>
        <ThemeProvider>{children}</ThemeProvider>
        <ServiceWorkerRegister />
              <CookieBanner />
      </body>
    </html>
  );
}
