import type { Metadata } from "next";

import "../globals.css";
import "../../design-system/tokens.css";

import PublicDocument, { publicViewport } from "@/components/common/PublicDocument";
import { resolveRobots } from "@/lib/seo";
import { baseSiteMetadata } from "@/lib/seo.core";

export const metadata: Metadata = baseSiteMetadata({
  title: { default: "By Imperio Dog", template: "%s | By Imperio Dog" },
  description: "Criadero de Pomerania en Bragança Paulista, São Paulo, Brasil.",
  robots: resolveRobots(),
});
export const viewport = publicViewport;

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <PublicDocument language="es">{children}</PublicDocument>;
}
