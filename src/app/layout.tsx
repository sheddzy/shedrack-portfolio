import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./admin/admin-theme.css";
import { BrandLoader } from "@/components/brand";
import { ScrollMotion } from "@/components/scroll-motion";

const googleAnalyticsId = "G-MV74GZ1GTQ";

export const metadata: Metadata = {
  metadataBase: new URL("https://shedrackebete.online"),
  title: "Shedrack Ebete | Operations, Projects & Business Systems",
  description: "Shedrack Ebete helps organisations bring structure to operations, projects and business systems.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Shedrack Ebete | Operations, Projects & Business Systems",
    description: "Turning business complexity into organised execution.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&family=Playfair+Display:wght@600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet" /></head>
      <body>
        <BrandLoader />
        <ScrollMotion />
        {children}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${googleAnalyticsId}', {
              page_path: window.location.pathname,
            });
          `}
        </Script>
      </body>
    </html>
  );
}
