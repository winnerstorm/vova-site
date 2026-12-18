import type { ReactNode } from "react";
import { RootDocument } from "@/components/RootDocument";
import { baseMetadata, siteViewport } from "@/lib/seo";

export const metadata = baseMetadata("en");
export const viewport = siteViewport;

export default function Layout({ children }: { children: ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
