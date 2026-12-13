import type { Metadata } from "next";
import "./globals.css";
import { BrandLoader } from "@/components/brand";
import { ScrollMotion } from "@/components/scroll-motion";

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
  return <html lang="en"><body><BrandLoader /><ScrollMotion />{children}</body></html>;
}