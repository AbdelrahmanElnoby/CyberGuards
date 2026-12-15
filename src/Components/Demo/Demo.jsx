import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionWrapper from "../Common/SectionWrapper";
import { CARD, LABEL } from "../Common/tones";
import { DEMO_MODELS } from "./models";

const STEPS = [
  ["Choose a check", "Pick what you want to scan from the list."],
  ["Add your input", "Paste a link or password, or upload a file."],
  ["Read the verdict", "See the result and find it later in your history."],
];

/**
 * The scanner: the part of the site people actually use. `activeId` / `onSelect` let the
 * page control which check is open (the hero uses this); without them it manages its own state.
 */
export default function Demo({ activeId: controlledId, onSelect }) {
  const [ownId, setOwnId] = useState(DEMO_MODELS[0].id);
  const activeId = controlledId ?? ownId;
  const setActiveId = onSelect ?? setOwnId;

  const tabRefs = useRef({});
  const active = DEMO_MODELS.find((m) => m.id === activeId) ?? DEMO_MODELS[0];
  const ActivePanel = active.Panel;

  // Arrow keys / Home / End move between tabs, as screen-reader users expect from a tablist.
  const handleTabKeys = (e) => {
    const index = DEMO_MODELS.findIndex((m) => m.id === active.id);
    const last = DEMO_MODELS.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const id = DEMO_MODELS[next].id;
    setActiveId(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <SectionWrapper
      id="scan"
      index="06"
      eyebrow="Scan"
      title="Run a scan"
      lead="This is the tool. Choose what to check, add your input, and get a verdict in seconds. Every result is saved to your scan history."
    >
      {/* How it works, in three steps */}
      <ol className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4 mb-8">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-4 pt-4 border-t border-white/10">
            <span className="font-mono text-sm text-brand-400 pt-0.5">{String(i + 1).padStart(2, "0")}</span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-white/55 mt-0.5">{text}</span>
            </span>
          </li>
        ))}
      </ol>

      {/* One tool window: the list of checks on the left, the working panel on the right. */}
      <div className={`${CARD} overflow-hidden grid grid-cols-1 lg:grid-cols-12`}>
        {/* ===== CHECK LIST ===== */}
        <div className="lg:col-span-4 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10">
          <p className={`${LABEL} hidden lg:block px-5 pt-5 pb-3`}>What to check</p>
          <div
            role="tablist"
            aria-label="Choose what to check"
            aria-orientation="vertical"
            onKeyDown={handleTabKeys}
            className="flex lg:block overflow-x-auto"
          >
            {DEMO_MODELS.map((model) => {
              const selected = model.id === active.id;
              const Icon = model.icon;
              return (
                <button
                  key={model.id}
                  ref={(el) => (tabRefs.current[model.id] = el)}
                  type="button"
                  role="tab"
                  id={`scan-tab-${model.id}`}
                  aria-selected={selected}
                  aria-controls="scan-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(model.id)}
                  className={`shrink-0 lg:w-full flex items-center gap-3 px-4 lg:px-5 py-3.5 lg:py-4 text-left transition-colors
                    border-b-2 lg:border-b-0 lg:border-l-2
                    focus-visible:outline-none focus-visible:bg-white/[0.06]
                    ${
                      selected
                        ? "border-brand-400 bg-white/[0.04] text-white"
                        : "border-transparent text-white/60 hover:text-white hover:bg-white/[0.03]"
                    }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${selected ? "text-brand-400" : ""}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-sm sm:text-[15px] whitespace-nowrap">{model.task}</span>
                    <span className="hidden lg:block font-mono text-xs text-white/40 mt-0.5">{model.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== ACTIVE CHECK ===== */}
        <div
          role="tabpanel"
          id="scan-panel"
          aria-labelledby={`scan-tab-${active.id}`}
          className="lg:col-span-8 min-w-0 p-5 sm:p-8"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="mb-6 pb-6 border-b border-white/10">
                <p className={`${LABEL} mb-2`}>{active.name}</p>
                <h3 className="font-display text-2xl font-semibold tracking-tight">{active.task}</h3>
                <p className="text-white/60 mt-1.5">{active.description}</p>
              </div>

              <ActivePanel />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  );
}
