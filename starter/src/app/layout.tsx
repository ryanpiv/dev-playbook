import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SITE } from "@data/site";

import "@/styles/globals.scss";

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
