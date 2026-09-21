import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Axon Sales Analytics Platform",
  description: "DevSecOps-ready Executive Business Intelligence & Sales Analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
