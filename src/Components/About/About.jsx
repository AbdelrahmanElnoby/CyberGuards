import SectionWrapper from "../Common/SectionWrapper";
import { LABEL } from "../Common/tones";

const FACTS = [
  { title: "Expert team", desc: "Certified experts in AI, ML, and cyber defense." },
  { title: "AI-powered security", desc: "Detects phishing and intrusions in real time." },
  { title: "Global trust", desc: "Used by companies, banks, and government sectors." },
];

export default function About() {
  return (
    <SectionWrapper id="about" index="02" eyebrow="About us" title="Who we are">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-12">
        {/* Statement, set large like a pull quote */}
        <p className="lg:col-span-7 font-display text-2xl sm:text-3xl leading-snug tracking-tight text-white/90">
          We are cybersecurity professionals specializing in phishing detection and network
          monitoring. Our mission is to build intelligent systems that{" "}
          <span className="text-brand-400">prevent digital threats before they happen.</span>
        </p>

        {/* Facts as a ruled list */}
        <dl className="lg:col-span-5 border-t border-white/10">
          {FACTS.map((fact, i) => (
            <div key={fact.title} className="flex gap-5 py-5 border-b border-white/10">
              <dt className={`${LABEL} w-8 shrink-0 pt-1`}>{String(i + 1).padStart(2, "0")}</dt>
              <dd>
                <p className="font-semibold text-white">{fact.title}</p>
                <p className="text-white/60 mt-1">{fact.desc}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </SectionWrapper>
  );
}
