import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./admin/admin-theme.css";
import { BrandLoader } from "@/components/brand";
import { ScrollMotion } from "@/components/scroll-motion";

const googleAnalyticsId = "G-MV74GZ1GTQ";

export const metadata: Metadata = {
  metadataBase: new URL("https://shedrackebete.online"),
  title: "Shedrack Ebete | AI & Business Systems Consultant",
  description: "Shedrack Ebete helps organisations improve business operations and implement intelligent systems through AI, automation, process improvement and technology.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Shedrack Ebete | AI & Business Systems Consultant",
    description: "Better business outcomes begin with better systems.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <BrandLoader />
        <ScrollMotion />
        {children}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`} strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${googleAnalyticsId}', { page_path: window.location.pathname });
          `}
        </Script>
      </body>
    </html>
  );
}
