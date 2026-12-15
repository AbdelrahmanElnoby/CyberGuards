import SectionWrapper from "../Common/SectionWrapper";
import { LABEL } from "../Common/tones";

const STEPS = [
  {
    step: "Data collection",
    desc: "Securely aggregating URLs, DNS, and network traffic data from multiple trusted sources in real time.",
  },
  {
    step: "Feature extraction",
    desc: "Intelligently analyzing URLs, HTML content, and connection metadata to identify suspicious patterns.",
  },
  {
    step: "ML detection",
    desc: "Applying advanced machine learning models to classify and detect phishing and malicious attempts instantly.",
  },
  {
    step: "Real-time monitoring",
    desc: "Continuous system surveillance with automated alerts and adaptive model updates for new threats.",
  },
];

export default function Technology() {
  return (
    <SectionWrapper
      id="technology"
      index="03"
      eyebrow="Technology"
      title="How a threat gets caught"
      lead="Four stages, from raw traffic to an alert on your dashboard."
    >
      {/* A pipeline read left to right: one continuous rule with a marker per stage. */}
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
        {STEPS.map((s, i) => (
          <li key={s.step} className="relative pt-8 border-t border-white/15">
            <span aria-hidden="true" className="absolute -top-[5px] left-0 w-2.5 h-2.5 bg-brand-400" />
            <p className={`${LABEL} mb-3`}>Step {String(i + 1).padStart(2, "0")}</p>
            <h3 className="font-display text-xl font-semibold tracking-tight mb-3">{s.step}</h3>
            <p className="text-white/60 text-[15px] leading-relaxed">{s.desc}</p>
          </li>
        ))}
      </ol>
    </SectionWrapper>
  );
}
