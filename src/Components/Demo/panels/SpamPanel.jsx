import { useState } from "react";
import axios from "axios";
import { Download, MailCheck, MailWarning } from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import { Alert, Dropzone, SavedNote, StatTile, SubmitButton, VerdictBanner } from "../ui";
import { baseName, downloadFile, getErrorMessage, savePrediction } from "../utils";

const SERVICE = "spam detector";
const LABEL_KEYS = ["prediction", "label", "Predicted_Label", "Spam", "is_spam", "result"];
const TEXT_KEYS = ["text", "message", "email", "body", "content", "subject"];

const getRowLabel = (row) => {
  if (row == null || typeof row !== "object") return String(row ?? "Unknown");
  const key = LABEL_KEYS.find((k) => row[k] != null);
  return key ? String(row[key]) : "Unknown";
};

const getRowPreview = (row) => {
  if (row == null || typeof row !== "object") return "";
  const key =
    TEXT_KEYS.find((k) => typeof row[k] === "string") ??
    Object.keys(row).find((k) => typeof row[k] === "string" && !LABEL_KEYS.includes(k));
  return key ? row[key] : "";
};

const isSpamLabel = (label) => {
  const s = String(label).toLowerCase();
  return (
    s === "spam" ||
    s === "1" ||
    s === "true" ||
    (s.includes("spam") && !s.includes("ham") && !s.includes("not"))
  );
};

const normalizeRows = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.predictions)) return data.predictions;
  return null;
};

const PREVIEW_ROWS = 20;

export default function SpamPanel() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const pickFile = ([next]) => {
    setFile(next);
    setResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!file) {
      setError("Choose a CSV file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const res = await axios.post(API_ENDPOINTS.SPAM_SCAN, formData, { timeout: 60000 });
      const data = res.data;
      const rows = normalizeRows(data);

      if (rows?.length) {
        const spamCount = rows.filter((row) => isSpamLabel(getRowLabel(row))).length;
        const hamCount = rows.length - spamCount;
        const mostCommon = spamCount >= hamCount ? "Spam" : "Ham";
        setResult({ rows, spamCount, hamCount, mostCommon, raw: data, fileName: file.name });
        savePrediction({ url: file.name, prediction: mostCommon });
      } else {
        setResult({ rows: null, raw: data, fileName: file.name });
      }
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, SERVICE));
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    const payload = result.rows ?? result.raw;
    downloadFile(
      typeof payload === "string" ? payload : JSON.stringify(payload, null, 2),
      `${baseName(result.fileName)}-spam-results.json`,
      "application/json"
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Dropzone
        accept=".csv"
        title="Drop an email CSV"
        hint="One email per row. Each row gets its own spam / ham prediction."
        onFiles={pickFile}
        file={file}
        onClear={() => pickFile([null])}
      />

      <SubmitButton loading={loading} disabled={!file} loadingText="Scanning emails…">
        Scan emails
      </SubmitButton>

      {error && <Alert title="Scan failed">{error}</Alert>}

      {result?.rows && (
        <div className="space-y-5">
          <VerdictBanner
            tone={result.spamCount === 0 ? "safe" : result.mostCommon === "Spam" ? "danger" : "warning"}
            icon={result.spamCount === 0 ? MailCheck : MailWarning}
            title={result.spamCount === 0 ? "No spam found" : `${result.spamCount} spam emails`}
          >
            {result.spamCount} of {result.rows.length} emails were flagged as spam.
          </VerdictBanner>

          <div className="grid grid-cols-3 gap-3">
            <StatTile label="Emails" value={result.rows.length} />
            <StatTile label="Spam" value={result.spamCount} tone="danger" />
            <StatTile label="Ham (legit)" value={result.hamCount} tone="safe" />
          </div>

          <div className="max-h-72 overflow-auto rounded-md border border-white/10 bg-ink-950">
            <table className="w-full text-sm text-left">
              <thead className="sticky top-0 bg-ink-800 text-white/55 text-xs uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-4 py-2.5 w-12">#</th>
                  <th scope="col" className="px-4 py-2.5">Email</th>
                  <th scope="col" className="px-4 py-2.5 w-28">Result</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.slice(0, PREVIEW_ROWS).map((row, i) => {
                  const label = getRowLabel(row);
                  const spam = isSpamLabel(label);
                  const preview = getRowPreview(row);
                  return (
                    <tr key={i} className="border-t border-white/5">
                      <td className="px-4 py-2.5 text-white/45 tabular-nums">{i + 1}</td>
                      <td className="px-4 py-2.5 text-white/75 max-w-0 truncate" title={preview}>
                        {preview || <span className="text-white/35">—</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            spam ? "bg-red-500/15 text-red-300" : "bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {result.rows.length > PREVIEW_ROWS && (
              <p className="px-4 py-2 text-white/45 text-xs border-t border-white/5">
                Showing the first {PREVIEW_ROWS} of {result.rows.length} rows. Download the results
                for the full list.
              </p>
            )}
          </div>
        </div>
      )}

      {result && !result.rows && result.raw != null && (
        <div className="space-y-2">
          <Alert tone="neutral" title="Raw response">
            The service answered in a format we can&apos;t chart yet, so here it is as-is.
          </Alert>
          <pre className="p-4 rounded-md bg-ink-950 border border-white/10 text-white/80 text-xs overflow-auto max-h-64">
            {typeof result.raw === "string" ? result.raw : JSON.stringify(result.raw, null, 2)}
          </pre>
        </div>
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {result.rows ? <SavedNote /> : <span />}
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 font-semibold text-sm hover:bg-emerald-500/20 transition"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download results (JSON)
          </button>
        </div>
      )}
    </form>
  );
}
