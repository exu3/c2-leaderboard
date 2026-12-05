import type { Metadata, Viewport } from "next";
import { GYM_NAME } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: `C2 Holiday Challenge unoffical leaderboard`,
  description: `${GYM_NAME} leaderboard for the Concept2 Holiday Challenge`,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
