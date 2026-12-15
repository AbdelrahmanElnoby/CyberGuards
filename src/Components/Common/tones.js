/* Colour and surface tokens shared across the app. Class names are written out in full so Tailwind keeps them. */

/** Meaning-carrying tones: alerts, verdicts and stat tiles. These are the only places colour varies. */
export const TONES = {
  safe: {
    text: "text-sage-300",
    border: "border-sage-500/40",
    bg: "bg-sage-500/10",
    bar: "bg-sage-400",
  },
  warning: {
    text: "text-gold-300",
    border: "border-gold-500/40",
    bg: "bg-gold-500/10",
    bar: "bg-gold-400",
  },
  danger: {
    text: "text-red-300",
    border: "border-red-500/40",
    bg: "bg-red-500/10",
    bar: "bg-red-400",
  },
  neutral: {
    text: "text-white/80",
    border: "border-white/15",
    bg: "bg-white/5",
    bar: "bg-white/40",
  },
};

/**
 * Icon chips, selected states and bars. Everything is neutral with the single brand accent
 * for "selected"; the keys are kept so models can be re-coloured later from this one place.
 */
const NEUTRAL = {
  text: "text-white/60", // labels next to an icon
  chip: "bg-white/5 border border-white/10 text-white/80", // square behind an icon
  line: "bg-white/15", // thin rule
  bar: "bg-brand-400", // progress / meter fill
  hoverBorder: "hover:border-white/25",
  groupBorder: "group-hover:border-white/25",
  selected: "border-brand-400 bg-brand-500/10", // active card
  solid: "bg-brand-600 text-white", // filled chip (selected icon)
  wash: "from-white/5",
};

export const ACCENTS = {
  brand: NEUTRAL,
  mint: NEUTRAL,
  iris: NEUTRAL,
  gold: NEUTRAL,
  coral: NEUTRAL,
  sage: NEUTRAL,
};

export const accentAt = () => NEUTRAL;

/** Flat panel used on every page: one surface colour, one hairline border. */
export const CARD = "rounded-lg border border-white/10 bg-ink-900";

export const INPUT =
  "w-full rounded-md bg-ink-950 border border-white/15 text-white placeholder-white/35 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 transition-colors";

/** Small uppercase mono label used for eyebrows, table headers and metadata. */
export const LABEL = "font-mono text-xs uppercase tracking-[0.14em] text-white/50";

/** Primary and secondary actions. Rectangular, solid, no glow. */
export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md font-semibold text-white bg-brand-600 hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";

export const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md font-semibold text-white border border-white/20 hover:border-white/40 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 transition-colors";
