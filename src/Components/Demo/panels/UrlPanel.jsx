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

// The API answers "safe" | "suspicious" | "phishing"; we store them under the app's own verdict names
// (config/verdicts.js) so new scans line up with the existing scan history.
const API_VERDICTS = {
  safe: "LEGITIMATE",
  suspicious: "SUSPICIOUS",
  phishing: "PHISHING",
};

const VERDICTS = {
  PHISHING: {
    tone: "danger",
    icon: ShieldAlert,
    text: "This link looks like a phishing page. Don't enter passwords or payment details on it.",
  },
  SUSPICIOUS: {
    tone: "warning",
    icon: TriangleAlert,
    text: "This link shows some warning signs. Only open it if you trust where it came from, and don't sign in or pay on it.",
  },
  LEGITIMATE: {
    tone: "safe",
    icon: ShieldCheck,
    text: "No phishing signals were found for this link.",
  },
};

const MAX_URL_LENGTH = 2000;

/** Adds https:// when the user leaves the scheme off; rejects anything that isn't http(s). */
const normalizeUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return { error: "Enter a URL to check." };
  if (trimmed.length > MAX_URL_LENGTH) {
    return { error: `That link is too long. URLs up to ${MAX_URL_LENGTH} characters can be checked.` };
  }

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
      const { data } = await axios.post(
        API_ENDPOINTS.URL_CHECK,
        { url: target },
        { headers: { "Content-Type": "application/json" }, timeout: 30000 }
      );

      const prediction = API_VERDICTS[String(data?.verdict ?? "").toLowerCase()];
      if (!prediction) {
        setError(`The ${SERVICE} returned a response we couldn't read.`);
        return;
      }

      setResult({
        url: target,
        prediction,
        score: typeof data.score === "number" ? data.score : null,
        domain: data.domain || "",
        allowlisted: data.allowlisted === true,
        rule: typeof data.rule === "string" && data.rule ? data.rule : "",
      });
      savePrediction({ url: target, prediction });
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, SERVICE));
    } finally {
      setLoading(false);
    }
  };

  const verdict = result ? VERDICTS[result.prediction] : null;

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
            {result.allowlisted && (
              <p className="mt-1 text-white/70">
                {result.domain ? <span className="font-mono">{result.domain}</span> : "This domain"} is on the
                detector&apos;s list of trusted domains.
              </p>
            )}
            {result.rule && <p className="mt-1 text-white/70">Matched rule: {result.rule}</p>}
            <p className="mt-2 font-mono text-xs text-white/55 break-all">{result.url}</p>
          </VerdictBanner>
          {result.score !== null && (
            <Meter label="Phishing score" value={result.score * 100} tone={verdict.tone} />
          )}
          <SavedNote />
        </div>
      )}
    </form>
  );
}
