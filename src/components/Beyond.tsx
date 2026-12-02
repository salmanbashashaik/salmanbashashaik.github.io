import { PERSONAL } from "../data/resume";
import Section from "./Section";
import { Reveal } from "../lib/motion";
import Spotify from "./Spotify";

export default function Beyond() {
  return (
    <Section
      id="beyond"
      title="Beyond the lab"
      aside={<p className="annotation text-[0.85rem] leading-relaxed">{PERSONAL.intro}</p>}
    >
      <Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {PERSONAL.items.map((i) => (
            <article key={i.label} className="card p-6">
              <p className="eyebrow">{i.label}</p>
              <p className="mt-3 text-[0.94rem]" style={{ color: "var(--ink-2)" }}>{i.text}</p>
            </article>
          ))}
          <Spotify />
          <article className="card p-6 sm:col-span-2">
            <p className="eyebrow">Favourite movies</p>
            <p className="mt-3 text-[0.94rem]" style={{ color: "var(--ink-2)" }}>{PERSONAL.movieBlurb}</p>
            <ol className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {PERSONAL.movies.map((m) => (
                <li key={m.title} className="min-w-0 pt-3" style={{ borderTop: "1px solid var(--rule-soft)" }}>
                  <span className="block">{m.title}</span>
                  <span className="meta block">{m.note}</span>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </Reveal>
    </Section>
  );
}
