import { ShieldCheck, Activity, Globe2, Headphones, ArrowRight } from "lucide-react";
import SectionWrapper from "../Common/SectionWrapper";
import { BTN_PRIMARY, BTN_SECONDARY } from "../Common/tones";

const SERVICES = [
  {
    icon: Activity,
    title: "Network monitoring",
    desc: "Real-time traffic analysis, anomaly detection, and continuous monitoring to keep your network secure.",
  },
  {
    icon: ShieldCheck,
    title: "Phishing URL detection",
    desc: "ML-powered detection of phishing URLs with automatic blocking and instant alerts to your team.",
  },
  {
    icon: Globe2,
    title: "Incident reporting",
    desc: "Comprehensive dashboards and alerts for all detected incidents with forensic-level detail.",
  },
  {
    icon: Headphones,
    title: "Consulting and support",
    desc: "Expert cybersecurity guidance and strategy sessions tailored to your organization’s needs.",
  },
];

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Services() {
  return (
    <SectionWrapper
      id="services"
      index="01"
      eyebrow="Services"
      title="Our services"
      lead="Adaptive defense, threat monitoring, and AI-driven detection for your organization."
    >
      {/* One ruled grid: cells share their borders, like a table. */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-white/10">
        {SERVICES.map(({ icon: Icon, title, desc }, i) => (
          <article
            key={title}
            className="group border-r border-b border-white/10 p-7 sm:p-9 hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-start justify-between mb-10">
              <span className="font-mono text-sm text-brand-400">{String(i + 1).padStart(2, "0")}</span>
              <Icon className="w-6 h-6 text-white/45 group-hover:text-white/80 transition-colors" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-semibold tracking-tight mb-3">{title}</h3>
            <p className="text-white/65 leading-relaxed max-w-md">{desc}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" onClick={() => scrollTo("scan")} className={BTN_PRIMARY}>
          Start a scan
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => scrollTo("contact")} className={BTN_SECONDARY}>
          Contact us
        </button>
      </div>
    </SectionWrapper>
  );
}
