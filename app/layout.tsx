import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthContext";

export const metadata: Metadata = {
  title: "Vishranti Ghar Foundation — Inventory System",
  description: "Senior Citizen Caring Centre, Thane — Inventory Management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
