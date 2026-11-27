import type { Metadata } from "next";
import "./globals.css";
import "./crm.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "AptCare AI",
  description: "Quản lý và hỗ trợ điều phối xử lý sự cố chung cư.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            containerAriaLabel="Thông báo"
            duration={6500}
            offset={24}
            mobileOffset={16}
            toastOptions={{
              closeButtonAriaLabel: "Đóng thông báo",
              style: {
                fontFamily: "Arial, Helvetica, sans-serif",
                fontSize: "14px",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
