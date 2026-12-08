import type { Metadata } from "next";
import "./globals.css";

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Vercel Next.js Demo";

export const metadata: Metadata = {
  title: appName,
  description: "Next.js demo app ready for Vercel deployment with GitHub Actions and Environment Variables",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
