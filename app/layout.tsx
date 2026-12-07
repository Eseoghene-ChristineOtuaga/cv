import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, Syne } from "next/font/google";
import { themeColors, themeScript } from "@/lib/theme";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Eseoghene Otuaga — Developer, Foodie & Chess Player",
    template: "%s — Eseoghene Otuaga",
  },
  description:
    "Eseoghene Christine Otuaga: developer and AI enthusiast building useful, playful things. Projects, notes, chess, and marshmallows.",
  openGraph: {
    title: "Eseoghene Otuaga — Developer, Foodie & Chess Player",
    description: "Developer and AI enthusiast building useful, playful things.",
    images: [{ url: "/ghibli.jpg", width: 1024, height: 1024, alt: "Eseoghene's portrait" }],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: themeColors.dark,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${syne.variable} ${instrumentSerif.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
