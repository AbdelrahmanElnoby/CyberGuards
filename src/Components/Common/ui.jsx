import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Info, LoaderCircle, TriangleAlert, CircleCheck } from "lucide-react";
import { INPUT, TONES } from "./tones";

export function FieldLabel({ htmlFor, children, hint }) {
  return (
    <div className="mb-2">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-white/90">
        {children}
      </label>
      {hint && <p className="text-xs text-white/50 mt-0.5">{hint}</p>}
    </div>
  );
}

export function SubmitButton({ loading, disabled, children, loadingText = "Working…", className = "" }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className={`inline-flex items-center justify-center gap-2 shrink-0 px-7 py-3.5 rounded-md font-semibold text-white
                 bg-brand-600
                 hover:bg-brand-500
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900
                 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all ${className}`}
    >
      {loading && <LoaderCircle className="w-5 h-5 animate-spin" aria-hidden="true" />}
      {loading ? loadingText : children}
    </button>
  );
}

const ALERT_ICONS = { danger: TriangleAlert, warning: TriangleAlert, safe: CircleCheck, neutral: Info };

export function Alert({ tone = "danger", title, children }) {
  const t = TONES[tone];
  const Icon = ALERT_ICONS[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      role={tone === "danger" ? "alert" : "status"}
      className={`flex gap-3 p-4 rounded-md border text-left ${t.border} ${t.bg}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${t.text}`} aria-hidden="true" />
      <div className="text-sm text-white/85">
        {title && <p className={`font-semibold mb-0.5 ${t.text}`}>{title}</p>}
        {children}
      </div>
    </motion.div>
  );
}

/** Labelled input with an optional leading icon and a show/hide toggle for passwords. */
export function TextField({ id, label, hint, error, icon: Icon, type = "text", className = "", ...inputProps }) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={className}>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <div className="relative">
        {Icon && (
          <Icon
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={isPassword && revealed ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`${INPUT} py-3.5 ${Icon ? "pl-12" : "pl-4"} ${isPassword ? "pr-12" : "pr-4"} ${
            error ? "border-red-500/60 focus:border-red-400 focus:ring-red-400/30" : ""
          }`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
          >
            {revealed ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
