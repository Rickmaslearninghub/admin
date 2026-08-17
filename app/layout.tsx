import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RMCodeLab Academy - Admin Dashboard",
  description: "Admin panel for RMCodeLab Academy",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-blue-50 to-white">
        {children}
      </body>
    </html>
  );
}
