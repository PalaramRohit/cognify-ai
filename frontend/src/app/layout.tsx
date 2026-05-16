import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cognify AI | Neural OS",
  description: "Real-time cognitive intelligence engine for the future of learning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gradient-main min-h-screen relative`}>
        {/* Ambient background orbs */}
        <div className="glow-orb -top-48 -left-48 opacity-30" />
        <div className="glow-orb top-1/2 -right-48 opacity-20" />
        <div className="glow-orb -bottom-48 left-1/2 -translate-x-1/2 opacity-10" />
        
        <main className="relative z-10 flex flex-col items-center">
          <AuthProvider>
            {children}
          </AuthProvider>
        </main>
      </body>
    </html>
  );
}
