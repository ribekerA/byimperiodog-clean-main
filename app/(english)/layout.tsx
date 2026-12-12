import type { Metadata } from "next";

import "../globals.css";
import "../../design-system/tokens.css";

import PublicDocument, { publicViewport } from "@/components/common/PublicDocument";
import { resolveRobots } from "@/lib/seo";
import { baseSiteMetadata } from "@/lib/seo.core";

export const metadata: Metadata = baseSiteMetadata({
  title: { default: "By Imperio Dog", template: "%s | By Imperio Dog" },
  description: "Pomeranian breeder in Bragança Paulista, São Paulo, Brazil.",
  robots: resolveRobots(),
});
export const viewport = publicViewport;

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <PublicDocument language="en">{children}</PublicDocument>;
}
