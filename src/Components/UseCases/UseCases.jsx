// src/Components/Sections/UseCases.jsx
import SectionWrapper from "../Common/SectionWrapper";

const CASES = [
  {
    name: "Banks and financial institutions",
    desc: "Shield customers from phishing, fake portals, and fraudulent transactions with real-time AI protection.",
    points: [
      "Instant phishing URL detection",
      "Secure transaction monitoring",
      "Credential theft prevention",
    ],
  },
  {
    name: "Large enterprises",
    desc: "Power your security teams with adaptive AI that learns from evolving threats and automates response.",
    points: [
      "Threat feed and SIEM integration",
      "Custom alert automation",
      "Self-learning detection engines",
    ],
  },
  {
    name: "Government and public sector",
    desc: "Strengthen national security with deep monitoring and intelligence systems built for large-scale defense.",
    points: [
      "National-scale threat analytics",
      "Zero-trust infrastructure support",
      "Defense-grade resilience tools",
    ],
  },
];

export default function UseCases() {
  return (
    <SectionWrapper
      id="usecases"
      index="05"
      eyebrow="Use cases"
      title="Who it's built for"
    >
      {/* Rows like a spec sheet: who, why, what they get. */}
      <div className="border-t border-white/10">
        {CASES.map((item, i) => (
          <article
            key={item.name}
            className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-4 py-9 border-b border-white/10"
          >
            <div className="md:col-span-4 flex gap-4">
              <span className="font-mono text-sm text-brand-400 pt-1.5">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-2xl font-semibold tracking-tight leading-tight">{item.name}</h3>
            </div>
            <p className="md:col-span-4 text-white/65 leading-relaxed">{item.desc}</p>
            <ul className="md:col-span-4 space-y-2.5 text-[15px] text-white/80">
              {item.points.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 shrink-0 bg-brand-400" />
                  {p}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </SectionWrapper>
  );
}
