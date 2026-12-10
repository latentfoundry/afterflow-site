import type { Metadata } from "next";
import { Bar, Closing, Figures, Footer, Source, Title } from "@/components/site";
import { Enhance } from "@/components/enhance";

const description = "Afterflow research: world modelling, operational simulation and learning from outcomes.";

export const metadata: Metadata = {
  title: "Research",
  description,
  alternates: { canonical: "/research/" },
  openGraph: { title: "Research · Afterflow", description, url: "/research/", images: ["/opengraph-image.png?v=3"] },
};

/* One present, many futures: the lines fan out from one point. */
function Fan() {
  const N = 17;
  const lines = Array.from({ length: N }, (_, i) => {
    const y = 24 + i * (252 / (N - 1));
    const k = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2);
    const op = 0.22 + 0.68 * (1 - k) ** 1.4;
    return { i, y, mid: 150 + (y - 150) * 0.2, op };
  });
  return (
    <svg className="fan" viewBox="0 0 640 300" aria-hidden="true">
      {lines.map(({ i, y, mid, op }) => (
        <g key={i}>
          <path pathLength={1} d={`M48 150C230 150 330 ${mid.toFixed(1)} 588 ${y.toFixed(1)}`} style={{ "--i": i, opacity: op.toFixed(2) } as React.CSSProperties} />
          <circle className="end" cx={588} cy={y.toFixed(1)} r={2.6} style={{ "--i": i, opacity: Math.min(1, op + 0.1).toFixed(2) } as React.CSSProperties} />
        </g>
      ))}
      <circle cx={48} cy={150} r={5} />
    </svg>
  );
}

export default function Research() {
  return (
    <>
      <Bar />
      <main>
        <section className="grid hero plain">
          <div className="t wide">
            <Title as="h1" className="text-display" at={80} ink="Research" grey="World modelling, operational simulation and learning from outcomes." />
            <p className="text-lead" data-rise="">Better decisions need models that understand how a business works and learn from what happens.</p>
          </div>
        </section>

        <section className="sec grid" id="results">
          <div className="t"><Title ink="Results" /></div>
          <div className="c sub"><Figures /></div>
        </section>

        <section className="sec grid" id="publications">
          <div className="t"><Title ink="Publications" /></div>
          <div className="c sub">
            <a className="paper" href="/research/rehearsalbench/" data-rise="">
              <figure className="card frost" data-scene="company"><div className="slot ill"><Fan /></div></figure>
              <h3 className="text-subtitle">RehearsalBench: Can AI Predict What Happens When You Change a Company?</h3>
              <p>Ten AI models ran simulated bank contact centres built from real call records. They got the direction of each change right and the size wrong.</p>
              <p className="text-caption meta"><span>November 2026</span><Source>Read</Source></p>
            </a>
            <div className="pubs" data-rise="">
              <a href="https://arxiv.org/abs/2611.22480"><time dateTime="2026-11">November 2026</time><span>RehearsalBench paper</span><Source>arXiv</Source></a>
              <a href="https://www.forecastbench.org/"><time dateTime="2026-12">December 2026</time><span>Aeven on the ForecastBench preliminary leaderboard</span><Source>ForecastBench</Source></a>
            </div>
          </div>
        </section>

        <Closing />
      </main>
      <Footer />
      <Enhance />
    </>
  );
}
