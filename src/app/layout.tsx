import type { Metadata, Viewport } from "next";
import { ShellController } from "@/components/shell/ShellController";
import "./globals.css";
import "./notes.css";
import "./search.css";
import "./transitions.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://manav1712.github.io"),
  title: {
    default: "Manav Jairam",
    template: "%s · Manav Jairam",
  },
  description: "I build AI infrastructure and tools for the engineers who run it.",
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
