import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

// Manrope at weight 800 for headings, like the reference site.
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Deeshawears", template: "%s · Deeshawears" },
  description: "Tailor-made sportswear, bags and gloves with your brand name. No minimum order quantity.",
};

export const viewport: Viewport = { themeColor: "#0b101a" };

// Runs before first paint so the saved theme never flashes.
const themeInit = `(function(){try{var m=localStorage.getItem('sw.appearance')||'system';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.classList.add('js')}catch(e){document.documentElement.dataset.theme='dark'}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={sans.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
