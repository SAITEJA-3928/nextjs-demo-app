import type { Metadata } from "next";
import { AiChatbot } from "@/components/AiChatbot";
import { CityProvider } from "@/components/CityProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "CinePulse — Book Movie Tickets, IMAX & Theatre Shows",
  description:
    "Modern full-stack movie ticket booking platform built with Next.js, React, Node.js, and MongoDB for Vercel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CityProvider>
          <Navbar />
          <div className="app-shell">{children}</div>
          <footer className="site-footer">
            <div className="container-wide footer-inner">
              <div className="footer-brand">
                <span className="brand-mark-sm">CP</span>
                <div>
                  <strong>CinePulse</strong>
                  <p>Next.js • React 19 • Node.js API • MongoDB • Vercel</p>
                </div>
              </div>
              <p className="footer-note">
                Instant M-Tickets • Live Seat Locking • Zero Queue Checkout
              </p>
            </div>
          </footer>
          <AiChatbot />
        </CityProvider>
      </body>
    </html>
  );
}
