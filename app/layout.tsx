import type { Metadata, Viewport } from "next";
import SetupNotice from "../components/SetupNotice";
import { isSupabaseConfigured } from "../lib/supabase/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "Görev Takip",
  description: "Sade görev takip uygulaması",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-dvh bg-emerald-50/40 text-slate-900 antialiased">
        {isSupabaseConfigured ? children : <SetupNotice />}
      </body>
    </html>
  );
}
