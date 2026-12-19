import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./aether.css";

const sans = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Deeshawears", template: "%s · Deeshawears" },
  description: "Tailor-made sportswear, bags and gloves with your brand name. No minimum order quantity.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

// Runs before first paint so the saved theme never flashes. First visit is light (the editorial look); the menu also offers dark and system.
const themeInit = `(function(){try{var m=localStorage.getItem('sw.appearance')||'light';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute('content',d?'#0c0d0f':'#ffffff')}catch(e){document.documentElement.dataset.theme='light'}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={sans.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
