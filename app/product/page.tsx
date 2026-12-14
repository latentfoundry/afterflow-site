import type { Metadata } from "next";
import { Bar, BookButton, Closing, Footer, Source, Title } from "@/components/site";
import { Enhance } from "@/components/enhance";
import { SYSTEMS } from "@/components/system-logos";
import "../../styles/product.css";

const description =
  "Afterflow finds where AI belongs in your company and builds a proof of concept fast. Then it runs it in a simulated copy of your company before you roll it out.";

/* The page is not listed yet: it has no link in the bar or the footer, it is left out of the sitemap, and it asks search
   engines not to index it. A link that is sent or scanned still opens it, with its own share image. */
const share = "Find where AI belongs. Watch it work first.";
const image = { url: "/product/opengraph-image.png?v=1", width: 1200, height: 630, alt: "Afterflow. Find where AI belongs. Watch it work first." };

export const metadata: Metadata = {
  title: "Product",
  description,
  alternates: { canonical: "/product/" },
  robots: { index: false, follow: false },
  openGraph: { title: share, description, url: "/product/", images: [image] },
  twitter: { card: "summary_large_image", title: share, description, images: [image.url] },
};

type Style = React.CSSProperties & Record<`--${string}`, string | number>;

/* Heroicons outline, as the guide's set names them */
const ICON = {
  open: "M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15",
  back: "M9 9V4.5M9 9H4.5M9 9 3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5 5.25 5.25",
  plus: "M12 4.5v15m7.5-7.5h-15",
};
function Svg({ k }: { k: keyof typeof ICON }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={ICON[k]} /></svg>
  );
}
function PauseButton({ own }: { own?: boolean }) {
  return <button className="ib" data-act="pause" data-pp-pause={own ? "" : undefined} aria-label={own ? "Pause the logos" : "Pause the scene"} />;
}

/* the four questions, as cards on the guide's stage. Each card is a product scene; the headline beside the stack is the question
   and its answer, and the open card's details set Afterflow beside what happens today */
const QUESTIONS = [
  { scene: "find", ink: "Where should AI go?", grey: "The places where work waits.", af: "Afterflow ranks the places where work waits by what each is worth a year.", today: "Today the choice goes to whoever asks loudest.", alt: "Three places to use AI agents, ranked by value a year." },
  { scene: "test", ink: "Why is it worth it?", grey: "A forecast before rollout.", af: "The forecast comes from running the proof of concept through simulated weeks of your company.", today: "Today you learn the return once it is in production.", alt: "A simulated week, today against the AI agent, with the time saved adding up." },
  { scene: "poc", ink: "How would it work?", grey: "A proof of concept you can run.", af: "Afterflow builds it fast from a few exports and interviews.", today: "Today nobody sees it working until the build is done.", alt: "The built agent with a Run button. The routing agent reads each request and sends it to a team, and a person approves each one." },
  { scene: "review", ink: "What if it goes wrong?", grey: "The simulation finds out first.", af: "It shows where the agent is wrong and what else the change moves.", today: "Today your staff and customers find the risks.", alt: "Simulated weeks fan out from today to rollout. One goes wrong, and the risk is marked where the simulation found it." },
];

/* the simulated week, as the home page has it: hours saved by the end of each day */
const WEEK = [
  { k: "mon", d: "Mon", saved: 19.6, line: "Wrong team avoided, 19 h 36 min sooner." },
  { k: "tue", d: "Tue", saved: 22.9, line: "Queue avoided, 3 h 20 min sooner." },
  { k: "wed", d: "Wed", saved: 22.9, line: "No difference." },
  { k: "thu", d: "Thu", saved: 22.9, line: "The agent was wrong, and a person caught it." },
  { k: "fri", d: "Fri", saved: 36.9, line: "Wrong team avoided, 14 h sooner." },
];
const X = (i: number) => 10 + i * 20;
const Y = (h: number) => 90 - (h / 40) * 80;

/* what each step hands on, shown as the piece of the product it produces */
function Ranked() {
  const rows = [["Ticket routing", "12% go to the wrong team first", "$205k"], ["Change approval", "4.8 days waiting for the weekly board", "up to $96k"], ["Incident routing", "15% reach the wrong person first", "$59k"]];
  return (
    <ol className="pp-rank">
      {rows.map(([n, f, v], i) => (
        <li key={n}><span className="n">{i + 1}</span><span className="nm">{n}<small>{f}</small></span><span className="v">{v}<small>a year</small></span></li>
      ))}
    </ol>
  );
}
function Chains() {
  return (
    <div className="pp-chains">
      <p><b>Today</b><span className="ch"><span>Desk</span><i /><span>Wrong team</span><i /><span>Right team</span></span><span className="hrs">25 h</span></p>
      <p><b>Proposed</b><span className="ch"><span className="ag">Agent</span><i /><span>Right team</span></span><span className="hrs">9 h</span></p>
    </div>
  );
}
function Stops() {
  return (
    <ol className="pp-stops" id="pp-poc" data-p="2">
      <li><b>1</b>Arrives</li><li><b>2</b>Agent reads it</li><li><b>3</b>Sent on</li>
    </ol>
  );
}
function Week() {
  let d = `M0 ${Y(0)}`;
  WEEK.forEach((w, i) => { d += `H${X(i)}V${Y(w.saved).toFixed(1)}`; });
  d += "H100";
  return (
    <div className="pp-sim">
      <p className="pp-fig"><strong className="text-title">36 h 56 min</strong> <span>saved in this simulated week</span></p>
      <div className="pp-chart" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path className="area" d={`${d}V100H0Z`} /><path className="ln" d={d} /></svg>
        {WEEK.map((w, i) => <i key={w.k} data-day={w.k} style={{ "--x": `${X(i)}%`, "--y": `${Y(w.saved)}%` } as Style} />)}
      </div>
      <span className="pp-seg pp-days" id="pp-week" role="group" aria-label="A day of the simulated week">
        {WEEK.map((w) => <button key={w.k} type="button" data-day={w.k} aria-pressed="false">{w.d}</button>)}
      </span>
      <p className="pp-dayline" aria-live="polite">
        {WEEK.map((w) => <span key={w.k} data-day={w.k}>{w.line}</span>)}
      </p>
    </div>
  );
}

/* the four steps beside the floor: a title in two lines, the step as rows, then what comes out as the product shows it */
const STEPS: { ink: string; grey: string; inp: string; does: string; out: string; doc: string; tint: string; piece: React.ReactNode }[] = [
  { ink: "Find where work stalls.", grey: "Ranked by what each fix is worth.", inp: "A few exports and interviews", does: "Maps how work moves between your teams", out: "Bottlenecks, ranked by value", doc: "Problem statement", tint: "find", piece: <Ranked /> },
  { ink: "Propose the change.", grey: "Today and proposed, side by side.", inp: "The ranked bottlenecks", does: "Sets out the step an agent takes over", out: "A change, with a person in charge of it", doc: "Business case", tint: "test", piece: <Chains /> },
  { ink: "Build a proof of concept.", grey: "Fast, as something you can run.", inp: "The proposed change", does: "Builds it", out: "A proof of concept you can run", doc: "Solution design", tint: "poc", piece: <Stops /> },
  { ink: "Simulate it in your company.", grey: "A typical week, run both ways.", inp: "The proof of concept", does: "Runs simulated weeks of your company", out: "Time saved and risks, before rollout", doc: "AI impact assessment and change request", tint: "review", piece: <Week /> },
];

const FAQ: [string, string][] = [
  ["How is this different from process mining?", "Process mining shows how work ran. Afterflow builds the fix and tests it in simulated weeks against leaving things as they are."],
  ["How much data do you need to start?", "A few exports of operational data and a handful of interviews with the people who do the work. Read-only access to the systems involved comes in where it helps."],
  ["How far does the proof of concept go?", "It is a working version of the change, built to run in the simulation. Each step writes the document your sign-off asks for, from the problem statement to the runbook. Once the change is signed off, Afterflow builds it and hands it to the team that will run it."],
  ["What if the agent gets it wrong?", "You see it in the simulation first. In the simulated week on this page, the agent was wrong on Thursday and a person caught it. The agent is tested with a person checking its work."],
  ["What does the simulation catch that a pilot would miss?", "It shows what else the change moves. When requests stop going to the wrong team, a queue can grow at the right one. The simulation runs whole weeks with the change in place, so you see that before rollout."],
  ["What does a first engagement look like?", "We take one process through the four steps, starting from a few exports and interviews. A pilot can run on synthetic or de-identified data."],
];

/* three rows of systems, ten to a row */
const ROWS = [0, 1, 2].map((r) => SYSTEMS.slice(r * 10, r * 10 + 10));

export default function Product() {
  return (
    <>
      <Bar />
      <main className="pp">
        {/* ---------- the opening: the promise, then one request on the floor. The scene plays by itself, today and then with
            Afterflow; the track jumps to either. ---------- */}
        <section className="grid hero pp-hero">
          <div className="t wide">
            <Title as="h1" className="text-display" at={80} ink="Find where AI belongs." grey="Watch it work first." />
          </div>
          <div className="pp-lede">
            <p className="text-lead" data-rise="">
              Afterflow finds where AI belongs in your company and builds a proof of concept fast. Then it runs it in a simulated copy of your company before you roll it out.
            </p>
            <div className="acts"><BookButton intro /></div>
          </div>
          <div className="full" data-intro="card" data-controls="">
            <figure className="card frost" data-scene="request">
              <div className="slot">
                <af-scene data-film="" id="pp-film" name="request" loop="" role="img" aria-label="A simulated service-delivery floor. Today one request goes from the desk to the wrong team, waits there, and takes 25 hours. With Afterflow the same request goes straight to the right team and takes 9 hours." />
              </div>
              <figcaption className="card-foot pp-foot">
                <span className="pp-seg" id="pp-mode" role="group" aria-label="One request, today or with Afterflow">
                  <button type="button" data-on="false" aria-pressed="true">Today</button>
                  <button type="button" data-on="true" aria-pressed="false">With Afterflow</button>
                </span>
                <span className="btns"><PauseButton /></span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ---------- four questions on the guide's stage: a stack of product scenes that steps as the page scrolls, and a card
            that opens. Without scripts the same words are a plain list. ---------- */}
        <section className="sec pp-qsec" id="questions">
          <div className="grid"><div className="t wide"><Title ink="Every AI project has to answer four questions." grey="Afterflow answers them before rollout." /></div></div>
          <ol className="grid st-plain">
            {QUESTIONS.map((q) => (
              <li className="full" key={q.ink}><h3 className="text-subtitle">{q.ink} <span className="g">{q.grey}</span></h3><p>{q.af} {q.today}</p></li>
            ))}
          </ol>
          <div className="st-hold" id="st-hold">
            <div className="st" id="st" tabIndex={0} role="group" aria-label="The four questions. Arrow keys change the card, Enter opens it and Escape closes it." data-q={JSON.stringify(QUESTIONS)}>
              <div className="grid st-ruler" aria-hidden="true"><i style={{ gridColumn: "2/6" }} /><i style={{ gridColumn: "6/12" }} /><i style={{ gridColumn: "8/11" }} /></div>
              <div className="st-col">
                <div className="st-hd" id="st-hd">
                  <div className="st-mask"><span className="st-ln" id="st-t1">{QUESTIONS[0].ink}</span></div>
                  <div className="st-mask"><span className="st-ln g" id="st-t2">{QUESTIONS[0].grey}</span></div>
                </div>
                <div className="st-btns" id="st-btns">
                  <button className="ib" id="st-b1" type="button" aria-label="Open the centre card" title="Open the centre card"><span className="st-ic"><span className="icn"><Svg k="open" /></span></span></button>
                </div>
              </div>
              <div className="st-bkw"><div className="st-bki" id="st-bki"><button className="ib" id="st-bk" type="button" aria-label="Back to the stack" title="Back to the stack" tabIndex={-1}><span className="st-ic"><span className="icn"><Svg k="back" /></span></span></button></div></div>
              <ul className="st-ul" id="st-ul">
                {QUESTIONS.map((q, i) => (
                  <li key={q.ink} data-c={i}>
                    <div className="st-media frost" data-scene={q.scene}><div className="slot"><af-scene name={q.scene} role="img" aria-label={q.alt} /></div></div>
                  </li>
                ))}
              </ul>
              <div className="st-fd t" /><div className="st-fd b" />
              <div className="st-dots" id="st-dots">{QUESTIONS.map((q) => <i key={q.ink} />)}</div>
              <div className="st-zoom" id="st-zoom" role="button" tabIndex={-1} aria-label="Show details" />
            </div>
          </div>
        </section>

        {/* ---------- how it works: four steps on the same floor. The floor holds while the steps pass beside it. ---------- */}
        <section className="pp-how" id="how">
          <div className="grid"><div className="t wide"><Title ink="Four steps on one model of your company." grey="The same floor and the same request run through all four." /></div></div>
          <div className="pp-steps">
            <div className="grid pp-steps-pin">
              <div className="pp-stage">
                <figure className="card frost" data-scene="floor">
                  <div className="slot"><af-scene id="pp-floor" name="floor" role="img" aria-label="The same floor through the four steps: where work waits, one request today, the agent arriving at the desk, and the same request with the agent." /></div>
                  <figcaption className="card-foot pp-foot">
                    <nav className="pp-seg" aria-label="Steps">
                      {["Find", "Propose", "Build", "Simulate"].map((n, i) => <a key={n} href={`#step-${i + 1}`} data-tab={i + 1}>{n}</a>)}
                    </nav>
                  </figcaption>
                </figure>
              </div>
              <div className="pp-cards">
                {STEPS.map((s, i) => (
                  <article className="pp-card" id={`step-${i + 1}`} data-step={i + 1} key={s.ink}>
                    <h3 className="text-subtitle"><span>{s.ink}</span>{" "}<span className="g">{s.grey}</span></h3>
                    <dl className="pp-io">
                      <div><dt>In</dt><dd>{s.inp}</dd></div>
                      <div><dt>Afterflow</dt><dd>{s.does}</dd></div>
                      <div><dt>Out</dt><dd>{s.out}</dd></div>
                      <div><dt>For sign-off</dt><dd>{s.doc}</dd></div>
                    </dl>
                    <div className="pp-out frost" data-scene={s.tint}><div className="pp-panel">{s.piece}</div></div>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <div className="grid">
            <div className="full sub">
              <div className="pubs" data-rise="">
                <a href="/research/rehearsalbench/"><span className="when">Research</span><span>RehearsalBench measures how well AI forecasts a change before rollout</span><Source>Read</Source></a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- the systems it reads from: three rows of logos, each moving the other way from the row above, then how it
            treats access and data ---------- */}
        <section className="sec pp-sysec" id="systems">
          <div className="grid">
            <div className="t wide"><Title ink="Connects to the systems your work runs in." grey="With read-only access, inside your environment." /></div>
            <div className="pp-syctl"><PauseButton own /></div>
          </div>
          <div className="pp-rows">
            {ROWS.map((row, r) => (
              <ul className="pp-sys" key={r}>
                {[0, 1, 2, 3].map((copy) => row.map(([name, colour, d]) => (
                  <li key={`${name}${copy}`} title={name} aria-hidden={copy ? true : undefined}>
                    <svg viewBox="0 0 24 24" role="img" aria-label={name} style={{ fill: colour }}><path d={d} /></svg>
                  </li>
                )))}
              </ul>
            ))}
          </div>
          <div className="grid">
            <dl className="full pp-trio">
              <div data-rise=""><dt className="text-subtitle">Read-only access</dt><dd>Afterflow reads your systems with record-level permissions.</dd></div>
              <div data-rise=""><dt className="text-subtitle">In your environment</dt><dd>Afterflow deploys in your cloud account or behind your firewall. Inference runs on models hosted in your region.</dd></div>
              <div data-rise=""><dt className="text-subtitle">No training on your data</dt><dd>Your data never trains Afterflow without your permission.</dd></div>
            </dl>
            <div className="full sub">
              <div className="pubs" data-rise="">
                <a href="/#trust"><span className="when">Trust</span><span>Where Afterflow runs and what it does with your data</span><Source>Read</Source></a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- questions: an accordion of rows between hairlines, one open at a time ---------- */}
        <section className="sec grid" id="faq">
          <div className="t wide"><Title ink="Fair questions." /></div>
          <ol className="full pp-acc" data-rise="">
            {FAQ.map(([q, a], i) => (
              <li className="pp-q" key={q}>
                <h3><button type="button" aria-expanded={i === 0} aria-controls={`a${i}`}><span className="text-subtitle">{q}</span><span className="pl"><Svg k="plus" /></span></button></h3>
                <div className="pp-a" id={`a${i}`}><p>{a}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <Closing />
      </main>
      <Footer />
      <Enhance scenes pre={["/assets/product-scenes.js"]} extra={["/assets/product.js"]} />
    </>
  );
}
