import type { Metadata } from "next";

import "../globals.css";
import "../../design-system/tokens.css";

import PublicDocument, { publicViewport } from "@/components/common/PublicDocument";
import { resolveRobots } from "@/lib/seo";
import { baseSiteMetadata } from "@/lib/seo.core";

export const metadata: Metadata = baseSiteMetadata({ robots: resolveRobots() });
export const viewport = publicViewport;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <PublicDocument language="pt-BR">{children}</PublicDocument>;
}
