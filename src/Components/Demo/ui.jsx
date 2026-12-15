import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CloudUpload, FileText, X, History } from "lucide-react";
import { TONES, formatBytes, matchesAccept } from "./utils";

export { Alert, FieldLabel, SubmitButton } from "../Common/ui";

export function VerdictBanner({ tone, icon: Icon, eyebrow = "Verdict", title, children }) {
  const t = TONES[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className={`flex gap-4 items-start p-5 rounded-lg border-2 ${t.border} ${t.bg}`}
    >
      {Icon && (
        <div className={`p-3 rounded-md bg-ink-950 ${t.text}`}>
          <Icon className="w-7 h-7" aria-hidden="true" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-white/50">{eyebrow}</p>
        <p className={`text-2xl font-bold ${t.text}`}>{title}</p>
        {children && <div className="text-sm text-white/75 mt-1">{children}</div>}
      </div>
    </motion.div>
  );
}

export function StatTile({ label, value, tone = "neutral" }) {
  const t = TONES[tone];
  return (
    <div className={`p-4 rounded-md border ${t.border} bg-ink-950`}>
      <p className="text-xs text-white/55">{label}</p>
      <p className={`text-2xl font-bold ${t.text}`}>{value}</p>
    </div>
  );
}

export function Meter({ label, value, tone = "neutral" }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      <div className="flex justify-between text-xs text-white/70 mb-1">
        <span>{label}</span>
        <span className="tabular-nums">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`h-full rounded-full ${TONES[tone].bar}`}
        />
      </div>
    </div>
  );
}

export function SavedNote() {
  return (
    <p className="flex items-center gap-2 text-xs text-white/50">
      <History className="w-4 h-4" aria-hidden="true" />
      Saved to your scan history.
      <Link to="/profile" className="text-brand-300 hover:text-brand-200 underline underline-offset-2">
        View dashboard
      </Link>
    </p>
  );
}

/**
 * Click-or-drop file picker. Calls onFiles with the files that match `accept`;
 * anything else is reported inline instead of being silently dropped.
 */
export function Dropzone({ accept, multiple = false, onFiles, title, hint, file, onClear }) {
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState(0);

  const take = (list) => {
    const all = Array.from(list || []);
    const ok = all.filter((f) => matchesAccept(f, accept));
    setRejected(all.length - ok.length);
    if (ok.length) onFiles(multiple ? ok : [ok[0]]);
  };

  return (
    <div>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="peer sr-only"
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          take(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-2 px-6 py-8 rounded-lg border-2 border-dashed cursor-pointer text-center transition-colors
          peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300
          ${
            dragging
              ? "border-brand-400 bg-brand-500/10"
              : "border-white/15 bg-black/20 hover:border-brand-500/50 hover:bg-brand-500/5"
          }`}
      >
        <CloudUpload className="w-9 h-9 text-brand-400" aria-hidden="true" />
        <span className="font-semibold text-white/90">
          {title}{" "}
          <span className="text-brand-300 underline underline-offset-2">or browse</span>
        </span>
        {hint && <span className="text-xs text-white/50 max-w-md">{hint}</span>}
      </label>

      {rejected > 0 && (
        <p className="mt-2 text-xs text-amber-300" role="status">
          {rejected === 1 ? "1 file was" : `${rejected} files were`} skipped because{" "}
          {rejected === 1 ? "it isn't" : "they aren't"} a supported type.
        </p>
      )}

      {file && (
        <div className="mt-3 flex items-center gap-3 p-3 rounded-md bg-white/5 border border-white/10">
          <FileText className="w-5 h-5 text-brand-300 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-white truncate">{file.name}</p>
            <p className="text-xs text-white/50">{formatBytes(file.size)}</p>
          </div>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label={`Remove ${file.name}`}
              className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
