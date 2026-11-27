import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/shared/context/UserContext";
import AppShellLayout from "@/shared/components/layouts/AppShellLayout";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logistics",
  description: "Internal logistics operations dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="min-h-full">
        <UserProvider>
          <AppShellLayout>{children}</AppShellLayout>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#fff",
                color: "#1c1917",
                border: "1px solid #e7e5e4",
                borderRadius: "12px",
                fontSize: "14px",
              },
              success: { iconTheme: { primary: "#15803d", secondary: "#fff" } },
              error: { iconTheme: { primary: "#b91c1c", secondary: "#fff" } },
            }}
          />
        </UserProvider>
      </body>
    </html>
  );
}
