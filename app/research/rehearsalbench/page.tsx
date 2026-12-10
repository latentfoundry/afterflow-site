import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Bar, Footer, SITE_URL } from "@/components/site";
import { RehearsalBench } from "@/components/rehearsal-bench";
import { Enhance } from "@/components/enhance";
import "../../../styles/rehearsalbench.css";

const title = "RehearsalBench: an AI benchmark for running a company";
const description = "Can AI run your company? Ten models ran simulated contact centres built from real call records. They got the direction of each change right and the size wrong.";
const url = "/research/rehearsalbench/";
const image = { url: "/research/rehearsalbench/opengraph-image.png?v=3", width: 1200, height: 630, alt: "RehearsalBench. Can AI run your company?" };

export const metadata: Metadata = {
  title: { absolute: `${title} · Afterflow` },
  description,
  alternates: { canonical: url },
  openGraph: { type: "article", siteName: "Afterflow", title: `${title} · Afterflow`, description, url, publishedTime: "2026-11-03", images: [image] },
  twitter: { card: "summary_large_image", title: `${title} · Afterflow`, description, images: [image] },
};

export default function RehearsalBenchPage() {
  const html = readFileSync(resolve("content/rehearsalbench/page.html"), "utf8");
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    url: `${SITE_URL}${url}`,
    headline: title,
    description,
    datePublished: "2026-11-03",
    dateModified: "2026-12-10",
    image: `${SITE_URL}${image.url}`,
    inLanguage: "en",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    citation: "https://arxiv.org/abs/2611.22480",
  };
  /* The leaderboard as a dataset, so Google Dataset Search can list the CSV. */
  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "RehearsalBench round 3 leaderboard",
    description: "Ten AI models planned and forecast changes to 14 simulated bank contact centres built from real call records. For each model: simulated running cost saved, forecast accuracy against always predicting no effect, 95% ranges and API cost per run.",
    url: `${SITE_URL}${url}#leaderboard`,
    datePublished: "2026-11-03",
    isAccessibleForFree: true,
    creator: { "@id": `${SITE_URL}/#organization` },
    variableMeasured: ["Cost saved", "Forecast accuracy", "Cost per run"],
    citation: "https://arxiv.org/abs/2611.22480",
    distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}/research/rehearsalbench/leaderboard.csv` },
  };
  return (
    <>
      <Bar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataset) }} />
      <RehearsalBench html={html} />
      <Footer />
      <Enhance />
    </>
  );
}
