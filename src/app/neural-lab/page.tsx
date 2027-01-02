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
    <div className="app-screen app-frame neural-lab-page">
      <AppToolbar record={neuralLabRoute} />
      <main className="app-content neural-lab-main">
        <h1 id="neural-lab-heading" className="neural-lab-heading">
          Neural Lab
        </h1>
        <noscript>
          <div className="neural-lab-noscript">
            <p>
              This page needs JavaScript to train models and draw the decision
              field. Neural Lab compares a linear classifier with a small
              hidden-layer network on labeled 2D points, including XOR.
            </p>
            <p>
              Daniel Gitelman, Vishwak Pabba, and Manav Jairam, UC San Diego,
              March 2024.
            </p>
            <p>
              <Link className="nav-link" href="/projects/1_project/">
                Read the archive entry
              </Link>
              {" · "}
              <a
                className="nav-link"
                href="https://github.com/Manav1712/Neural-Network-Viz"
                rel="noopener noreferrer"
              >
                Group project repository
              </a>
              {" · "}
              <a
                className="nav-link"
                href="https://dgitelman1.github.io/Neural-Network-Visualization/"
                rel="noopener noreferrer"
              >
                Open the original demo
              </a>
            </p>
          </div>
        </noscript>
        <NeuralLabApp />
      </main>
    </div>
  );
}
