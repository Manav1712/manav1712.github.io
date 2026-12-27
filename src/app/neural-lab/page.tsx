import type { Metadata } from "next";
import Link from "next/link";
import { NeuralLabApp } from "@/components/apps/neural/NeuralLabApp";
import { AppToolbar } from "@/components/shell/AppToolbar";
import { neuralLabRoute } from "@/content/routes";
import "./neural-lab.css";

export const metadata: Metadata = {
  title: neuralLabRoute.title,
  description: neuralLabRoute.description,
  alternates: {
    canonical: neuralLabRoute.canonicalPath,
  },
  openGraph: {
    title: `${neuralLabRoute.title} · Manav Jairam`,
    description: neuralLabRoute.description,
    url: neuralLabRoute.canonicalPath,
    siteName: "Manav Jairam",
    type: "website",
  },
};

export default function NeuralLabPage() {
  return (
    <div className="app-screen">
      <AppToolbar record={neuralLabRoute} />
      <main className="page-shell">
        <h1 id="neural-lab-heading">Neural Lab</h1>
        <p className="muted">
          Compare a linear classifier with a small hidden-layer network. Add points,
          then train, pause, step, or reset.
        </p>
        <p>
          This lab modernizes the March 2024 UC San Diego group project by Daniel
          Gitelman, Vishwak Pabba, and Manav Jairam.
        </p>
        <p>
          <Link className="nav-link" href="/projects/1_project/">
            Read the archive entry
          </Link>
          {" · "}
          <a
            className="nav-link"
            href="https://dgitelman1.github.io/Neural-Network-Visualization/"
            rel="noopener noreferrer"
          >
            Open the original demo
          </a>
        </p>
        <noscript>
          <p>This page needs JavaScript to train models and draw plots.</p>
        </noscript>
        <NeuralLabApp />
      </main>
    </div>
  );
}
