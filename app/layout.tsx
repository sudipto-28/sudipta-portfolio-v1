import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { PERSON, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/components/siteData";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const sans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

// The automatic fallback is a resized Arial, which is not monospaced and wraps
// the small labels differently. The system monospace faces listed in
// globals.css have the same character width, so nothing moves on swap.
const mono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

const TITLE = "Sudipta Mondal — AI Engineer";
const DESCRIPTION =
  "AI Engineer building and running RAG assistants, AI agents and LLM workflows in production, backed by eight years of full-stack SaaS and DevOps work.";
const OG_DESCRIPTION =
  "AI systems that run in production: RAG assistants, AI agents and LLM workflows, backed by eight years of full-stack SaaS and DevOps work.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s — Sudipta Mondal",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "AI Engineer",
    "RAG",
    "Retrieval-Augmented Generation",
    "AI Agents",
    "LLM Workflows",
    "n8n Automation",
    "Workflow Automation",
    "SaaS Development",
    "Full-Stack Engineer",
    "React",
    "Vue",
    "Next.js",
    "NestJS",
    "Node.js",
    "AWS",
    "Kubernetes",
    "Project Management",
    "Sudipta Mondal",
  ],
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.name,
  publisher: PERSON.name,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // The share image comes from app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: TITLE,
    description: OG_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: OG_DESCRIPTION,
  },
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  // Add your verification tokens once you claim each console.
  // verification: { google: "...", yandex: "...", other: { "msvalidate.01": "..." } },
};

export const viewport: Viewport = {
  themeColor: "#06070a",
  colorScheme: "dark",
};

function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: PERSON.name,
    url: SITE_URL,
    image: new URL(PERSON.image, SITE_URL).toString(),
    jobTitle: PERSON.jobTitle,
    description: PERSON.description,
    email: `mailto:${PERSON.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: PERSON.addressLocality,
      addressCountry: PERSON.addressCountry,
    },
    knowsAbout: [...PERSON.knowsAbout],
    sameAs: SOCIAL_LINKS.map((link) => link.href),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

function WebsiteJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description: DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#person` },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${serif.variable}`}
    >
      <body>
        <PersonJsonLd />
        <WebsiteJsonLd />
        {children}
      </body>
    </html>
  );
}
