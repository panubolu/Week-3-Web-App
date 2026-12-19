import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import Analytics from "@/components/analytics/Analytics";
import { SiteFooter, SiteHeader } from "@/components/SiteFrame";
import theme from "@/theme";
import { SITE_URL } from "./site";

const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-atkinson",
});

// Google Search Console's "HTML tag" code. It is public (it ends up in every
// page), but lives in Vercel rather than the repo so it can change without a
// code change. With no value set, no tag is added (ADR-0020).
const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

// Shared by every page. Public pages add their own through pageMetadata.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "FirstStep",
  description:
    "A guided conversation that helps new Tech Fleet members find a confident first step.",
  ...(googleSiteVerification ? { verification: { google: googleSiteVerification } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={atkinson.variable}>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <SiteHeader />
            {children}
            <SiteFooter />
            <Analytics />
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
