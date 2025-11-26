// app/layout.tsx
import "./globals.css";
import type { ReactNode } from "react";
import { Open_Sans } from "next/font/google";
import { GrocerBuddyProvider } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

export const metadata = {
  title: "GrocerBuddy",
  description: "Your grocery helper",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={openSans.variable}>
        <GrocerBuddyProvider>
          {children}
        </GrocerBuddyProvider>
      </body>
    </html>
  );
}
