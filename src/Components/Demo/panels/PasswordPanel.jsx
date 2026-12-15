import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { CircleCheck, CircleX, Eye, EyeOff, Lightbulb } from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import { Alert, FieldLabel, SavedNote, StatTile, SubmitButton } from "../ui";
import { TONES, getErrorMessage, savePrediction } from "../utils";

const SERVICE = "password checker";

const STRENGTH = {
  weak: { level: 1, tone: "danger" },
  medium: { level: 2, tone: "warning" },
  strong: { level: 3, tone: "safe" },
};

const CHECKS = [
  ["has_uppercase", "Uppercase letters"],
  ["has_lowercase", "Lowercase letters"],
  ["has_digits", "Numbers"],
  ["has_special", "Special characters"],
];

export default function PasswordPanel() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!password) {
      setError("Enter a password to check.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(API_ENDPOINTS.PASSWORD_CHECK, { password }, { timeout: 30000 });
      setResult(res.data);
      savePrediction({ url: "Password Analysis", prediction: res.data?.strength_label });
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, SERVICE));
    } finally {
      setLoading(false);
    }
  };

  const strength = STRENGTH[String(result?.strength_label ?? "").toLowerCase()] ?? {
    level: 0,
    tone: "neutral",
  };
  const tone = TONES[strength.tone];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <FieldLabel htmlFor="demo-password">Password to test</FieldLabel>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              id="demo-password"
              type={visible ? "text" : "password"}
              autoComplete="off"
              spellCheck={false}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setResult(null);
              }}
              placeholder="e.g. Summer2024!"
              className="w-full pl-4 pr-12 py-3.5 rounded-md bg-ink-950 border border-white/15 text-white placeholder-white/35
                         focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 transition"
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Hide password" : "Show password"}
              aria-pressed={visible}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
            >
              {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <SubmitButton loading={loading} disabled={!password} loadingText="Checking…">
            Check strength
          </SubmitButton>
        </div>
      </div>

      <Alert tone="neutral" title="Use a sample, not your real password">
        The password is sent to our analysis server to be scored. Try one that looks like yours
        instead of the one you actually use.
      </Alert>

      {error && <Alert title="Couldn't check this password">{error}</Alert>}

      {result && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className={`p-5 rounded-lg border-2 ${tone.border} ${tone.bg}`} role="status">
            <p className="text-xs uppercase tracking-wider text-white/50">Strength</p>
            <p className={`text-2xl font-bold capitalize ${tone.text}`}>{result.strength_label}</p>
            <div className="grid grid-cols-3 gap-2 mt-3" aria-hidden="true">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-2 rounded-full ${step <= strength.level ? tone.bar : "bg-white/10"}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <StatTile label="Time to crack" value={result.crack_time ?? "—"} tone={strength.tone} />
            </div>
            <StatTile label="Length" value={result.length ?? password.length} />
            <StatTile label="Character pool" value={result.character_pool_size ?? "—"} />
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CHECKS.map(([key, label]) => {
              const ok = Boolean(result[key]);
              return (
                <li
                  key={key}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-md bg-ink-950 border border-white/10 text-sm"
                >
                  {ok ? (
                    <CircleCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <CircleX className="w-5 h-5 text-red-400" aria-hidden="true" />
                  )}
                  <span className={ok ? "text-white/85" : "text-white/55"}>{label}</span>
                  <span className="sr-only">{ok ? "present" : "missing"}</span>
                </li>
              );
            })}
          </ul>

          {result.tips?.length > 0 && (
            <div className="p-4 rounded-md border border-amber-500/30 bg-amber-500/5">
              <p className="flex items-center gap-2 font-semibold text-amber-300 mb-2">
                <Lightbulb className="w-4 h-4" aria-hidden="true" />
                How to make it stronger
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-white/75">
                {result.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          <SavedNote />
        </motion.div>
      )}
    </form>
  );
}
