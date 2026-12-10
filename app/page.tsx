import { Bar, BookButton, Closing, Figures, Footer, Source, Spec, Team, Title } from "@/components/site";
import { Enhance } from "@/components/enhance";

const STEPS = [
  {
    name: "Find",
    ink: "Finds where work waits.",
    grey: "Ranks where AI pays off.",
    text: "Each opportunity shows what it would save in a year.",
    scene: "find",
    alt: "Three places to use AI agents, ranked by value a year.",
  },
  {
    name: "Test",
    ink: "Runs a typical week both ways.",
    grey: "Today, and with the AI in place.",
    text: "You see each ticket it would have saved, and the one where a person caught the AI’s mistake.",
    scene: "test",
    alt: "A simulated week, today against the AI agent, with the time saved adding up.",
  },
  {
    name: "Approve",
    ink: "Writes what sign-off needs.",
    grey: "From business case to runbook.",
    text: "Each stage writes the document your governance asks for. Afterflow then builds the change and hands it to the team that will run it.",
    scene: "approve",
    alt: "The documents written at each stage, from the problem statement to the runbook.",
  },
];

function PauseButton() {
  return <button className="ib" data-act="pause" aria-label="Pause the scene" />;
}

export default function Home() {
  return (
    <>
      <Bar />
      <main>
        <section className="grid hero">
          <div className="t wide">
            <Title as="h1" className="text-display" at={80} ink="Afterflow simulates your company." grey="Find where AI belongs and prove it before you build." />
            <div className="acts"><BookButton intro /></div>
          </div>
          <div className="full" data-intro="card" data-controls="">
            <figure className="card frost" data-scene="company">
              <div className="slot">
                <af-scene data-film="" name="company" loop="" role="img" aria-label="A simulated service-delivery floor. One ticket goes from the desk to the wrong team, waits there, and takes 25 hours to resolve. With a routing agent at the desk, the same ticket goes straight to the right team and takes 9 hours." />
              </div>
              <figcaption className="card-foot"><span className="btns"><PauseButton /></span></figcaption>
            </figure>
          </div>
        </section>

        <Team />

        <section className="sec grid" id="engine">
          <div className="t">
            <Title ink="Your company as an environment." grey="Every rollout as an experiment." />
            <p className="text-lead" data-rise="">Reinforcement learning taught machines to drive. Afterflow uses it to teach companies to change.</p>
          </div>
          <Spec rows={[
            ["Ontology", "A model of how work moves through your company, built from a few exports, read-only connectors and interviews."],
            ["Simulation", "Each change runs there against doing nothing, across thousands of futures."],
            ["Learning", "Agents train in it, and each forecast is scored against what happened."],
          ]} />
        </section>

        <section className="sec grid" id="how">
          <div className="t wide"><Title ink="Afterflow takes an AI change" grey="from first finding to sign-off." /></div>
          <div className="full steps-track">
          <ol className="steps" data-rise="">
            {STEPS.map((s, i) => (
              <li className="step" data-controls="" data-scene={s.scene} key={s.name}>
                <span className="glass frost" aria-hidden="true" />
                <button className="step-head" aria-expanded={i === 0} aria-controls={`s${i + 1}`}>
                  <span className="n">{i + 1}</span><span className="nm text-subtitle">{s.name}</span>
                </button>
                <span className="btns"><PauseButton /></span>
                <span className="prog" aria-hidden="true"><i /></span>
                <div className="step-body" id={`s${i + 1}`}>
                  <div className="step-in">
                    <div>
                      <h3 className="text-subtitle" data-step-lines=""><span>{s.ink}</span>{" "}<span className="g">{s.grey}</span></h3>
                      <p data-step-lines="">{s.text}</p>
                    </div>
                    <div className="slot"><af-scene data-film="" name={s.scene} role="img" aria-label={s.alt} /></div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          </div>
        </section>

        <section className="sec grid" id="trust">
          <div className="t"><Title ink="Sovereign by design." grey="Afterflow runs where your data lives." /></div>
          <Spec rows={[
            ["Private VPC", "Deploys in your cloud account or behind your firewall."],
            ["Sovereign models", "Inference runs on models hosted in your region."],
            ["Privacy", "Your data never trains Afterflow without your permission."],
            ["Security", "Read-only access with record-level permissions."],
            ["Governance", "Each decision and its assumptions stay on record for audit."],
          ]} />
        </section>

        <section className="sec grid" id="research">
          <div className="t"><Title ink="Research" grey="World modelling, operational simulation and learning from outcomes." /></div>
          <div className="c sub">
            <Figures />
            <div className="pubs" data-rise="">
              <a href="/research/"><span className="when">Publications</span><span>RehearsalBench, and Aeven on ForecastBench</span><Source>Read</Source></a>
            </div>
          </div>
        </section>

        <Closing />
      </main>
      <Footer />
      <Enhance scenes />
    </>
  );
}
