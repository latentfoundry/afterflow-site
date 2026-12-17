import { Logos } from "@/components/logos";

export const SITE_URL = "https://afterflow.dev";
export const BOOK = "https://calendly.com/mika-afterflow/afterflow-intro";
export const EMAIL = "founders@afterflow.dev";
export const LINKEDIN = "https://www.linkedin.com/company/getafterflow/";

/* The bar: the lockup on the page's first column, the buttons on its last. */
export function Bar() {
  return (
    <header className="bar grid">
      <div className="full bar-in">
        <a className="logo" href="/" aria-label="Afterflow home">
          <img src="/design/afterflow/logo/lockup.svg" alt="Afterflow" width={122} height={18} />
        </a>
        <nav aria-label="Main">
          <a className="nb" href="/research/">Research</a>
          <a className="nb" href="/company/">Company</a>
          <a className="nb primary" href={BOOK}>Book a demo</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="grid">
      <p className="text-caption foot full">
        <span>© 2026 Afterflow Inc.</span>
        <a href="/research/">Research</a>
        <a href="/company/">Company</a>
        <a href="/#trust">Trust</a>
        <a href={LINKEDIN}>LinkedIn</a>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
    </footer>
  );
}

/* A title in two lines: the first in ink, the second in grey. */
export function Title({ as: Tag = "h2", className = "text-title", ink, grey, at }: { as?: "h1" | "h2" | "h3"; className?: string; ink: string; grey?: string; at?: number }) {
  return (
    <Tag className={className} data-lines="" data-at={at}>
      <span>{ink}</span>
      {/* A space between the two lines, so a search snippet or a copied title keeps its words apart. */}
      {grey ? " " : null}
      {grey ? <span className="g">{grey}</span> : null}
    </Tag>
  );
}

export function BookButton({ intro }: { intro?: boolean }) {
  return <a className="btn lb" data-label="" data-intro={intro ? "ctl" : undefined} href={BOOK}>Book a demo</a>;
}

/* The closing line. A page may give its own two lines. */
export function Closing({ ink = "See your company with AI", grey = "before you change it." }: { ink?: string; grey?: string } = {}) {
  return (
    <section className="sec grid cta">
      <div className="t wide">
        <Title className="text-display" ink={ink} grey={grey} />
        <div className="acts"><BookButton /></div>
      </div>
    </section>
  );
}

export function Team() {
  return (
    <section className="sec grid" id="team">
      <div className="t"><Title ink="Previously at" /></div>
      <div className="c">
        <Logos />
        <p className="text-lead" data-rise="">Our team has delivered production AI and enterprise transformations across Fortune 500 and ASX-listed organisations.</p>
      </div>
    </section>
  );
}

/* Rows on the page between hairlines: a name, then what it means. */
export function Spec({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="c spec">
      {rows.map(([name, line]) => (
        <div data-rise="" key={name}><dt>{name}</dt><dd>{line}</dd></div>
      ))}
    </dl>
  );
}

export function Arrow() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
    </svg>
  );
}

/* The source of a publication, which swaps for an arrow when its row is pointed at. */
export function Source({ children }: { children: React.ReactNode }) {
  return (
    <span className="src"><span className="sw2"><span>{children}</span><span><Arrow /></span></span></span>
  );
}

/* The two results: three times the forecast precision, and a rank in the top 6%. */
export function Figures() {
  return (
    <dl className="spec figs">
      <div data-in="" data-rise="">
        <dt className="fig">3x</dt>
        <dd>
          <p>Three times the forecast precision of the best frontier model on RehearsalBench, our benchmark: 75% against 25%, on eight simulated contact centres.</p>
          <div className="bars" role="img" aria-label="Afterflow 75%, best frontier model 25%">
            <span>Afterflow</span><span className="track"><i style={{ "--to": 0.75 } as React.CSSProperties} /></span><span className="v" data-count="75">75%</span>
            <span>Best frontier model</span><span className="track them"><i style={{ "--to": 0.25 } as React.CSSProperties} /></span><span className="v" data-count="25">25%</span>
          </div>
        </dd>
      </div>
      <div data-in="" data-rise="">
        <dt className="fig">Top 6%</dt>
        <dd>
          <p>Aeven, our forecasting model, ranks 23rd of 413 entries on ForecastBench&rsquo;s tournament leaderboard, as of 16&nbsp;December 2026. It forecasts better than 96% of the AI models ForecastBench has tested.</p>
          <div className="field" id="field" role="img" aria-label="413 entries in rank order. The entries ahead are shaded and Afterflow is marked at 23rd." />
        </dd>
      </div>
    </dl>
  );
}
