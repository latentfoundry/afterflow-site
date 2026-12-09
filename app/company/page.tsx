import type { Metadata } from "next";
import { Bar, Closing, Footer, Team, Title } from "@/components/site";
import { Enhance } from "@/components/enhance";

const description = "Afterflow is an applied simulation lab building the simulation foundation engine for enterprise operations.";

export const metadata: Metadata = {
  title: "Company: vision and mission",
  description,
  alternates: { canonical: "/company/" },
  openGraph: { title: "Company · Afterflow", description, url: "/company/", images: ["/opengraph-image.png?v=2"] },
};

const VISION: [string, string?][] = [
  ["We envision a world where a company can see a change before it makes it."],
  ["Where a year of operations runs in an afternoon,", "and the best future is chosen from thousands."],
  ["Today a transformation is decided on a slide and judged a year later.", "Most of what it teaches is lost."],
  ["Afterflow forecasts each change and learns from the result.", "Each rollout sharpens the next forecast."],
  ["The end state is a company that knows how to improve itself."],
];

export default function Company() {
  return (
    <>
      <Bar />
      <main>
        <section className="grid hero plain">
          <div className="t wide">
            <Title as="h1" className="text-display" at={80} ink="Afterflow is an applied simulation lab." grey="We are building the simulation foundation engine for enterprise operations." />
          </div>
        </section>

        <section className="sec grid manifesto">
          <div className="t"><Title ink="Vision" /></div>
          <div className="c">
            {VISION.map(([ink, grey]) => (
              <p className="text-title" data-lines="" key={ink}>
                <span>{ink}</span>
                {grey ? " " : null}
                {grey ? <span className="g">{grey}</span> : null}
              </p>
            ))}
          </div>
        </section>

        <section className="sec grid manifesto">
          <div className="t"><Title ink="Mission" /></div>
          <div className="c"><p className="text-title" data-lines=""><span>Make every company better at getting better.</span></p></div>
        </section>

        <Team />
        <Closing />
      </main>
      <Footer />
      <Enhance />
    </>
  );
}
