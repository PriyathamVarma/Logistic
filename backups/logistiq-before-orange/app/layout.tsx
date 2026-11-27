import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from "@/shared/context/UserContext";
import AppShellLayout from "@/shared/components/layouts/AppShellLayout";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logitics",
  description: "Internal logistics operations dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <UserProvider>
          <AppShellLayout>{children}</AppShellLayout>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#fff",
                color: "#333",
                border: "1px solid #e2e8f0",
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
