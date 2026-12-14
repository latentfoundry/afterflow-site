import type { Metadata } from "next";
import { Bar, BookButton, Closing, Footer, Source, Title } from "@/components/site";
import { Enhance } from "@/components/enhance";
import { SYSTEMS } from "@/components/system-logos";
import "../../styles/product.css";

const description =
  "Afterflow finds where AI belongs in your company and builds a working proof of concept in days. It runs in a simulation of your company, so you see the results before you roll anything out.";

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
  plus: "M12 4.5v15m7.5-7.5h-15",
  info: "m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z",
};
function Svg({ k }: { k: keyof typeof ICON }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={ICON[k]} /></svg>
  );
}
function PauseButton({ own }: { own?: boolean }) {
  return <button className="ib" data-act="pause" data-pp-pause={own ? "" : undefined} aria-label={own ? "Pause the logos" : "Pause the scene"} />;
}

/* the four questions, as the home page's steps: one open at a time, each with its answer, what happens today, how Afterflow
   answers it, and a product scene */
const QUESTIONS = [
  { scene: "find", name: "Where should AI go?", ink: "The places where work waits.", grey: "Today the choice goes to whoever asks loudest.", text: "Afterflow ranks the places where work waits by what each is worth a year.", alt: "Three places to use AI agents, ranked by value a year." },
  { scene: "test", name: "Why is it worth it?", ink: "A forecast before rollout.", grey: "Today you learn the return once it is in production.", text: "The forecast comes from running the proof of concept through simulated weeks of your company.", alt: "A simulated week, today against the AI agent, with the time saved adding up." },
  { scene: "poc", name: "How would it work?", ink: "A proof of concept you can run.", grey: "Today nobody sees it working until the build is done.", text: "Afterflow builds it in days from a few exports and interviews.", alt: "The built agent with a Run button. The routing agent reads each request and sends it to a team, and a person approves each one." },
  { scene: "review", name: "What if it goes wrong?", ink: "The simulation finds out first.", grey: "Today your staff and customers find the risks.", text: "It shows where the agent is wrong and what else the change moves.", alt: "Simulated weeks fan out from today to rollout. One goes wrong, and the risk is marked where the simulation found it." },
];

/* the simulated week, as the home page has it: hours saved by the end of each day */
const WEEK = [
  { k: "mon", d: "Mon", sign: "won", saved: 19.6, line: "Wrong team avoided, 19 h 36 min sooner." },
  { k: "tue", d: "Tue", sign: "slow", saved: 22.9, line: "Queue avoided, 3 h 20 min sooner." },
  { k: "wed", d: "Wed", sign: "even", saved: 22.9, line: "No difference." },
  { k: "thu", d: "Thu", sign: "caught", saved: 22.9, line: "The agent was wrong, and a person caught it." },
  { k: "fri", d: "Fri", sign: "won", saved: 36.9, line: "Wrong team avoided, 14 h sooner." },
];
/* the sign the product gives a day, as the home page draws them: faster, a queue avoided, no difference, caught by a person */
const SIGN: Record<string, string> = {
  won: "M6.5 12.5l3.7 3.5 7.3-7.5",
  slow: "M12 7.5V12l3 2M12 5a7 7 0 1 0 .01 0",
  even: "M7 10h10M7 14h10",
  caught: "M12 6a3 3 0 1 0 .01 0M6.5 18.5c.9-3.5 2.9-4.7 5.5-4.7s4.6 1.2 5.5 4.7",
};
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
        {WEEK.map((w, i) => (
          <i key={w.k} data-day={w.k} data-k={w.sign} style={{ "--x": `${X(i)}%`, "--y": `${Y(w.saved)}%` } as Style}><svg viewBox="0 0 24 24"><path d={SIGN[w.sign]} /></svg></i>
        ))}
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
/* a mark for what each row of a step is: what goes in, what Afterflow does, what comes out, and the document it writes */
const MARK: Record<string, React.ReactNode> = {
  doc: <><rect x="7" y="4" width="18" height="24" rx="4" /><path d="M12 11h8M12 16h8M12 21h5" /></>,
  map: <><circle cx="6" cy="16" r="3" /><circle cx="26" cy="8" r="3" /><circle cx="26" cy="24" r="3" /><path d="M9 16c8 0 6-8 14-8M9 16c8 0 6 8 14 8" /></>,
  ranked: <path d="M6 8h20M6 16h13M6 24h8" strokeWidth={3.4} />,
  route: <><path d="M4 10h7c7 0 7 12 14 12h3M4 22h7" /><circle cx="16" cy="16" r="3" /></>,
  sides: <><rect x="5" y="6" width="9" height="20" rx="3" /><rect x="18" y="6" width="9" height="20" rx="3" /></>,
  build: <><rect x="5" y="17" width="10" height="10" rx="2.5" /><rect x="17" y="17" width="10" height="10" rx="2.5" /><rect x="11" y="5" width="10" height="10" rx="2.5" /></>,
  run: <><rect x="4" y="6" width="24" height="20" rx="4" /><path d="M14 12l6 4-6 4z" /></>,
  weeks: <><rect x="5" y="6" width="22" height="20" rx="4" /><path d="M5 12h22M11 6V4M21 6V4M10 18h3M16 18h3M22 18h1" /></>,
  rollout: <path d="M5 26h22M6 21c7 0 8-4 11-8s5-6 9-6" />,
  signed: <><rect x="7" y="4" width="18" height="24" rx="4" /><path d="M11.5 16.5l3.2 3.2 6-7" /></>,
};
function Io({ s }: { s: (typeof STEPS)[number] }) {
  const rows: [string, string, string, string][] = [["in", "In", s.inp, s.marks[0]], ["af", "Afterflow", s.does, s.marks[1]], ["out", "Out", s.out, s.marks[2]], ["doc", "For sign-off", s.doc, "signed"]];
  return (
    <dl className="pp-io">
      {rows.map(([k, name, text, m]) => (
        <div className={`k-${k}`} key={k}>
          <dt><span className="ic" aria-hidden="true"><svg viewBox="0 0 32 32">{MARK[m]}</svg></span>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

const STEPS: { ink: string; grey: string; inp: string; does: string; out: string; doc: string; marks: [string, string, string]; tint: string; piece: React.ReactNode }[] = [
  { ink: "Find where work stalls.", grey: "Ranked by what each fix is worth.", inp: "A few exports and interviews", does: "Maps how work moves between your teams", out: "Bottlenecks, ranked by value", doc: "Problem statement", marks: ["doc", "map", "ranked"], tint: "find", piece: <Ranked /> },
  { ink: "Propose the fix.", grey: "Today and proposed, side by side.", inp: "The ranked bottlenecks", does: "Sets out the step an agent takes over", out: "A change, with a person in charge of it", doc: "Business case", marks: ["ranked", "route", "sides"], tint: "test", piece: <Chains /> },
  { ink: "Build a proof of concept.", grey: "In days, as something you can run.", inp: "The proposed change", does: "Builds it", out: "A proof of concept you can run", doc: "Solution design and change request", marks: ["route", "build", "run"], tint: "poc", piece: <Stops /> },
  { ink: "Simulate it in your company.", grey: "A typical week, run both ways.", inp: "The proof of concept", does: "Runs simulated weeks of your company", out: "Time saved and risks, before rollout", doc: "AI impact assessment", marks: ["run", "weeks", "rollout"], tint: "review", piece: <Week /> },
];

/* the questions in the order a buyer's security and operations people ask them. The first SHOWN are on the page; the rest
   come with "Show more". */
const SHOWN = 7;
const FAQ: [string, string][] = [
  ["How do you meet our security requirements?", "Afterflow runs inside your environment with read-only access, so your data stays under your existing controls and certifications. Our SOC 2 Type I audit is planned for March 2027, with ISO 27001 to follow, and we complete your security review before any pilot."],
  ["Where does Afterflow run, and where does our data stay?", "In your cloud account or behind your firewall, so your data stays with you. The AI models run in your region."],
  ["Is our data used to train Afterflow?", "Your data never trains Afterflow without your permission. What Afterflow learns about your company stays yours."],
  ["What kind of work can Afterflow automate?", "Any process where an AI agent can take on part of the work, from customer service to finance and IT operations. Afterflow ranks your processes by what automating each is worth, then builds and tests the first one before rollout."],
  ["Which systems does it connect to, and what access does it need?", "The systems shown above, including Salesforce and Oracle. Access is read-only, with permissions you set. If we don’t have a connector yet, we start from an export."],
  ["How accurate are the forecasts?", "Three times as precise as the best frontier model on RehearsalBench, our benchmark. Our forecasting model, Aeven, ranks in the top 10% on ForecastBench. After rollout, we score every forecast against what happened."],
  ["What does a first engagement look like?", "We take one process through the four steps, starting from a few exports and interviews. The proof of concept takes days, and a pilot can run on synthetic or de-identified data. Once you sign off, we build it and hand it to your team."],
  ["How are decisions governed and audited?", "You decide which steps a person approves, and every decision is logged with its evidence. Each step also writes its sign-off document, from the problem statement to the runbook."],
  ["What if the agent gets it wrong?", "You find out in the simulation, before it reaches anyone. In the week on this page, the agent got Thursday wrong and a person caught it."],
  ["What does the simulation catch that a pilot would miss?", "It runs thousands of weeks where a pilot runs a few, so you see the rare bad week and where work piles up downstream. It shows staff sticking to the old way and customers calling back, and checks whether an agent can reach data it shouldn’t."],
  ["How is this different from process mining?", "Process mining shows how work ran. Afterflow builds the fix and tests it before you roll it out."],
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
              {description}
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

        {/* ---------- four questions, as the home page's steps: the list holds while the scroll opens each one in turn, and its
            scene plays as far as the scroll has gone ---------- */}
        <section className="sec grid pp-qsec" id="questions">
          <div className="t wide"><Title ink="Every AI project has to answer four questions." grey="Afterflow answers them before rollout." /></div>
          <div className="full steps-track">
            <ol className="steps" data-rise="">
              {QUESTIONS.map((q, i) => (
                <li className="step" data-controls="" data-scene={q.scene} key={q.name}>
                  <span className="glass frost" aria-hidden="true" />
                  <button className="step-head" aria-expanded={i === 0} aria-controls={`q${i + 1}`}>
                    <span className="n">{i + 1}</span><span className="nm text-heading">{q.name}</span>
                  </button>
                  <span className="btns"><PauseButton /></span>
                  <span className="prog" aria-hidden="true"><i /></span>
                  <div className="step-body" id={`q${i + 1}`}>
                    <div className="step-in">
                      <div>
                        <h3 className="text-subtitle" data-step-lines=""><span>{q.ink}</span>{" "}<span className="g">{q.grey}</span></h3>
                        <p data-step-lines="">{q.text}</p>
                      </div>
                      <div className="slot"><af-scene data-film="" name={q.scene} role="img" aria-label={q.alt} /></div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- how it works: four steps on the same floor. The floor holds while the steps pass beside it. ---------- */}
        <section className="pp-how" id="how">
          <div className="grid"><div className="t wide"><Title ink="Four steps on one model of your company." grey="The same floor and the same request run through all four." /></div></div>
          <div className="pp-steps">
            <div className="grid pp-steps-pin">
              <div className="pp-stage">
                <figure className="card frost" data-scene="floor">
                  <div className="slot"><div className="pp-back" aria-live="polite" /><af-scene id="pp-floor" name="floor" role="img" aria-label="The same floor through the four steps: where work waits, today’s route beside the proposed one, the agent arriving at the desk, and the request replayed for each day of a simulated week. On Thursday the agent is wrong and a person catches it." /></div>
                  <figcaption className="card-foot pp-foot">
                    <nav className="pp-seg" aria-label="Steps">
                      {["Find", "Propose", "Build", "Simulate"].map((n, i) => <a key={n} href={`#step-${i + 1}`} data-tab={i + 1}>{n}</a>)}
                    </nav>
                    <span className="btns pp-flip"><button className="ib" type="button" aria-pressed="false" aria-label="Show this step’s details" title="Show this step’s details"><span className="icn"><Svg k="info" /></span></button></span>
                  </figcaption>
                </figure>
              </div>
              <div className="pp-cards">
                {STEPS.map((s, i) => (
                  <article className="pp-card" id={`step-${i + 1}`} data-step={i + 1} key={s.ink}>
                    <h3 className="text-subtitle"><span>{s.ink}</span>{" "}<span className="g">{s.grey}</span></h3>
                    <Io s={s} />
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
            <div className="t wide"><Title ink="Connects to the systems your work runs in," grey="such as your ticketing, CRM and ERP." /></div>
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
          <div className="t wide"><Title ink="Common questions." /></div>
          <ol className="full pp-acc" data-rise="">
            {FAQ.map(([q, a], i) => (
              <li className={i < SHOWN ? "pp-q" : "pp-q more"} key={q}>
                <h3><button type="button" aria-expanded={i === 0} aria-controls={`a${i}`}><span className="text-subtitle">{q}</span><span className="pl"><Svg k="plus" /></span></button></h3>
                <div className="pp-a" id={`a${i}`}><p>{a}</p></div>
              </li>
            ))}
          </ol>
          <button className="full pp-more" type="button" aria-expanded="false"><span>Show {FAQ.length - SHOWN} more questions</span><span className="pl"><Svg k="plus" /></span></button>
        </section>

        <Closing ink="See the fix working" grey="before you roll it out." />
      </main>
      <Footer />
      <Enhance scenes smooth={false} pre={["/assets/product-scenes.js"]} extra={["/assets/product.js"]} />
    </>
  );
}
