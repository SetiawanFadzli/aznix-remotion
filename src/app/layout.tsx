import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AznixRemotion - Code to Video Generator",
  description: "Transform your code snippets into stunning Remotion motion graphics videos.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased selection:bg-pink-200 selection:text-pink-900 bg-[#fff8f9] text-slate-700">
        {children}
      </body>
    </html>
  );
}
