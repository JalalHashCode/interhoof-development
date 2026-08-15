import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InterHof · Order Workspace",
  description: "Unified order execution workspace for tasks, documents, shipments, amendments and claims in secondary metals trading.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
