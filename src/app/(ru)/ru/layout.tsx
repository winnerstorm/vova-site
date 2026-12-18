import type { ReactNode } from "react";
import { RootDocument } from "@/components/RootDocument";
import { baseMetadata, siteViewport } from "@/lib/seo";

export const metadata = baseMetadata("ru");
export const viewport = siteViewport;

export default function Layout({ children }: { children: ReactNode }) {
  return <RootDocument locale="ru">{children}</RootDocument>;
}
