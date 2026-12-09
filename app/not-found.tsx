import type { Metadata } from "next";
import { Bar, Footer, Title } from "@/components/site";
import { Enhance } from "@/components/enhance";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Bar />
      <main>
        <section className="grid hero plain">
          <div className="t wide">
            <Title as="h1" className="text-display" at={80} ink="Page not found." grey="It may have moved." />
            <div className="acts"><a className="nb primary" href="/">Go to the home page</a></div>
          </div>
        </section>
      </main>
      <Footer />
      <Enhance />
    </>
  );
}
