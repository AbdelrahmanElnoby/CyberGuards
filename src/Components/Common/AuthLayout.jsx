import { motion } from "framer-motion";
import { ShieldCheck, History, MessageSquare } from "lucide-react";
import PageShell from "./PageShell";
import { CARD, accentAt } from "./tones";
import logo from "../../assets/images/11.png";

const PERKS = [
  { icon: ShieldCheck, text: "Five AI models for links, traffic, email, passwords and faces" },
  { icon: History, text: "A dashboard that keeps your scan history and threat trends" },
  { icon: MessageSquare, text: "A cybersecurity assistant to answer your questions" },
];

export default function AuthLayout({ title, subtitle, children, footer, navProps }) {
  return (
    <PageShell navProps={navProps}>
      <div className="flex justify-center px-4 pt-8 sm:pt-12 pb-16">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Brand panel (wide screens only) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block"
          >
            <img src={logo} alt="" className="h-12 w-auto mb-8 grayscale brightness-125" />
            <h1 className="font-display text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.05]">
              Stay ahead of threats with{" "}
              <span className="text-brand-400">
                Cyber Guards
              </span>
            </h1>
            <p className="mt-4 text-white/65 text-lg max-w-md">
              One account for every model, your scan history and the security assistant.
            </p>
            <ul className="mt-8 space-y-4">
              {PERKS.map(({ icon: Icon, text }, i) => (
                <li key={text} className="flex items-start gap-3 text-white/80">
                  <span className={`p-2 rounded-md ${accentAt(i).chip}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="pt-1.5">{text}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={`${CARD} w-full max-w-md mx-auto p-6 sm:p-8`}
          >
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">{title}</h2>
            {subtitle && <p className="text-white/60 mt-1.5 mb-6">{subtitle}</p>}
            {children}
            {footer && <div className="mt-6 pt-6 border-t border-white/10 text-center text-sm text-white/60">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </PageShell>
  );
}
