import { ArrowRight } from "lucide-react";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL } from "../Common/tones";
import { DEMO_MODELS } from "../Demo/models";

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

/**
 * The hero's job is to say "this is a tool, start here". The right-hand panel lists the
 * five checks as actions; choosing one opens the scanner below with that check selected.
 */
export default function Home({ onStartScan }) {
  return (
    <section id="home" className="relative text-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-12 items-start pt-10 sm:pt-14 pb-16 sm:pb-20">
        {/* ----- Message ----- */}
        <div className="lg:col-span-6 min-w-0">
          <p className={`${LABEL} mb-6`}>
            <span className="text-brand-400">Cyber Guards</span>
            <span aria-hidden="true"> / </span>AI threat detection
          </p>

          <h1 className="font-display font-semibold tracking-tight leading-[0.98] text-[2.75rem] sm:text-6xl lg:text-[4.25rem]">
            Scan it before <span className="text-brand-400">you trust it.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg text-white/70 leading-relaxed">
            Paste a link, upload network traffic or emails, test a password, or check a face photo.
            Our AI models tell you in seconds whether it&apos;s a threat.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={() => onStartScan?.()} className={BTN_PRIMARY}>
              Start a scan
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollTo("services")} className={BTN_SECONDARY}>
              See our services
            </button>
          </div>

          <dl className="hidden sm:grid mt-12 pt-6 border-t border-white/10 grid-cols-3 gap-6 max-w-lg">
            {[
              ["5", "kinds of check"],
              ["Seconds", "to a verdict"],
              ["1", "dashboard for every scan"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-display text-2xl sm:text-3xl font-semibold">{value}</dt>
                <dd className="mt-1 text-sm text-white/55">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ----- Start here: pick a check ----- */}
        <div className="lg:col-span-6 min-w-0">
          <div className="rounded-lg border border-white/10 bg-ink-900 overflow-hidden">
            <div className="px-5 pt-5 pb-4 border-b border-white/10">
              <p className={`${LABEL} mb-2`}>Start here</p>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                What do you want to check?
              </h2>
            </div>

            <ul>
              {DEMO_MODELS.map((model) => {
                const Icon = model.icon;
                return (
                  <li key={model.id} className="border-b border-white/5 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onStartScan?.(model.id)}
                      className="group w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-white/[0.04] focus-visible:outline-none focus-visible:bg-white/[0.06] transition-colors"
                    >
                      <span className="p-2.5 rounded-md bg-white/5 border border-white/10 text-white/70 group-hover:text-brand-400 group-hover:border-brand-400/40 transition-colors">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold">{model.task}</span>
                        <span className="block text-sm text-white/55 truncate">{model.ask}</span>
                      </span>
                      <ArrowRight
                        className="w-4 h-4 shrink-0 text-white/30 group-hover:text-brand-400 group-hover:translate-x-0.5 transition"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="px-5 py-3.5 border-t border-white/10 text-xs text-white/45">
              No account needed. Results are saved to your scan history on this device.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
