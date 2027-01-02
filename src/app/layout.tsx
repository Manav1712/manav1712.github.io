import type { Metadata, Viewport } from "next";
import { ShellController } from "@/components/shell/ShellController";
import "./globals.css";
import "./calculator.css";
import "./notes.css";
import "./books.css";
import "./files.css";
import "./contact.css";
import "./cv.css";
import "./search.css";
import "./transitions.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://manav1712.github.io"),
  title: {
    default: "Manav Jairam",
    template: "%s · Manav Jairam",
  },
  description:
    "Manav Jairam's personal workspace for notes, files, contact details, and a résumé.",
  openGraph: {
    title: "Manav Jairam",
    description:
      "Manav Jairam's personal workspace for notes, files, contact details, and a résumé.",
    url: "/",
    siteName: "Manav Jairam",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ShellController>{children}</ShellController>
      </body>
    </html>
  );
}
