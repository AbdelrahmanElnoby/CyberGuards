import { useState } from "react";
import axios from "axios";
import { Link2, ShieldCheck, ShieldAlert, TriangleAlert } from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import { Alert, FieldLabel, Meter, SavedNote, SubmitButton, VerdictBanner } from "../ui";
import { getErrorMessage, savePrediction } from "../utils";

const SERVICE = "URL detector";

const EXAMPLES = [
  "https://www.wikipedia.org",
  "http://secure-account-verify.example.com/login",
];

const VERDICTS = {
  PHISHING: {
    tone: "danger",
    icon: ShieldAlert,
    text: "This link looks like a phishing page. Don't enter passwords or payment details on it.",
  },
  MALWARE: {
    tone: "warning",
    icon: TriangleAlert,
    text: "This link may distribute malware. Avoid opening or downloading anything from it.",
  },
};

const SAFE = {
  tone: "safe",
  icon: ShieldCheck,
  text: "No phishing or malware signals were found for this link.",
};

/** Adds https:// when the user leaves the scheme off; rejects anything that isn't http(s). */
const normalizeUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return { error: "Enter a URL to check." };

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  if (hasScheme && !/^https?:\/\//i.test(trimmed)) {
    return { error: "Only http:// and https:// links can be checked." };
  }

  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname.includes(".")) throw new Error("no tld");
    return { url: candidate };
  } catch {
    return { error: "That doesn't look like a valid web address." };
  }
};

export default function UrlPanel() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const { url: target, error: invalid } = normalizeUrl(url);
    if (invalid) {
      setError(invalid);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        API_ENDPOINTS.URL_PREDICT,
        { urls: [target] },
        { headers: { "Content-Type": "application/json" }, timeout: 30000 }
      );

      const data = Array.isArray(res.data) ? res.data[0] : res.data;
      const prediction = String(data?.prediction ?? data?.label ?? "").toUpperCase();
      if (!prediction) {
        setError(`The ${SERVICE} returned a response we couldn't read.`);
        return;
      }

      const confidence = data.confidence ?? data.probability ?? data.score;
      setResult({ url: target, prediction, confidence });
      savePrediction({ url: target, prediction });
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, SERVICE));
    } finally {
      setLoading(false);
    }
  };

  const verdict = result ? VERDICTS[result.prediction] ?? SAFE : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <FieldLabel htmlFor="demo-url" hint="Paste a full link. We'll add https:// if you leave it off.">
          Website URL
        </FieldLabel>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40"
              aria-hidden="true"
            />
            <input
              id="demo-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="example.com/login"
              className="w-full pl-12 pr-4 py-3.5 rounded-md bg-ink-950 border border-white/15 text-white placeholder-white/35
                         focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 transition"
            />
          </div>
          <SubmitButton loading={loading} disabled={!url.trim()} loadingText="Checking…">
            Check URL
          </SubmitButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
          <span className="text-white/45">Try:</span>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setUrl(example);
                setResult(null);
                setError("");
              }}
              className="px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-white/70 font-mono break-all hover:border-brand-500/50 hover:text-brand-200 transition"
            >
              {example.replace(/^https?:\/\//, "")}
            </button>
          ))}
        </div>
      </div>

      {error && <Alert title="Couldn't check this URL">{error}</Alert>}

      {result && (
        <div className="space-y-4">
          <VerdictBanner tone={verdict.tone} icon={verdict.icon} title={result.prediction}>
            <p>{verdict.text}</p>
            <p className="mt-2 font-mono text-xs text-white/55 break-all">{result.url}</p>
          </VerdictBanner>
          {typeof result.confidence === "number" && (
            <Meter
              label="Model confidence"
              value={result.confidence <= 1 ? result.confidence * 100 : result.confidence}
              tone={verdict.tone}
            />
          )}
          <SavedNote />
        </div>
      )}
    </form>
  );
}
