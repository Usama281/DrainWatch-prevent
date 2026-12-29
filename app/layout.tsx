import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "DrainWatch Prevent | Drainage & Sanitation Solutions", template: "%s | DrainWatch Prevent" },
  description: "Professionally managed drainage, sanitation and preventive maintenance services for commercial properties and housing communities.",
  openGraph: {
    title: "DrainWatch Prevent",
    description: "Professional drainage and sanitation solutions for commercial properties.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
