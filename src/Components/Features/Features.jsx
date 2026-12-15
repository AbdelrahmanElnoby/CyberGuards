import { Shield, Network, Brain, Activity, Code, Cloud } from "lucide-react";
import SectionWrapper from "../Common/SectionWrapper";
import { LABEL } from "../Common/tones";

const FEATURES = [
  {
    icon: Shield,
    title: "Phishing URL detection",
    subtitle: "AI-driven",
    desc: "Advanced machine learning algorithms detect phishing attempts in real-time with 99%+ accuracy.",
  },
  {
    icon: Network,
    title: "Adaptive network intelligence",
    subtitle: "Smart monitoring",
    desc: "Self-learning systems that adapt to new threats and network patterns automatically.",
  },
  {
    icon: Brain,
    title: "Behavior-based analysis",
    subtitle: "Threat detection",
    desc: "Analyze user behavior patterns to identify anomalies and potential security breaches.",
  },
  {
    icon: Activity,
    title: "Real-time dashboard",
    subtitle: "Incident monitoring",
    desc: "Comprehensive live dashboard with instant alerts and detailed incident reporting.",
  },
  {
    icon: Code,
    title: "Secure integration APIs",
    subtitle: "Seamless integration",
    desc: "RESTful APIs for easy integration with your existing security infrastructure.",
  },
  {
    icon: Cloud,
    title: "Hybrid cloud deployment",
    subtitle: "Flexible architecture",
    desc: "Deploy on-premises, cloud, or hybrid environments with enterprise-grade security.",
  },
];

export default function Features() {
  return (
    <SectionWrapper
      id="features"
      index="04"
      eyebrow="Features"
      title="What you get"
      lead="Detection, monitoring and reporting in one platform."
    >
      {/* A ruled list rather than boxed cards: each item hangs from its own hairline. */}
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
        {FEATURES.map(({ icon: Icon, title, subtitle, desc }) => (
          <li key={title} className="pt-6 border-t border-white/10">
            <div className="flex items-center justify-between mb-5">
              <p className={LABEL}>{subtitle}</p>
              <Icon className="w-5 h-5 text-white/40" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-semibold tracking-tight mb-2">{title}</h3>
            <p className="text-white/60 text-[15px] leading-relaxed">{desc}</p>
          </li>
        ))}
      </ul>
    </SectionWrapper>
  );
}
