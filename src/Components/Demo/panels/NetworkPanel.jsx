import { useState } from "react";
import axios from "axios";
import Papa from "papaparse";
import { Download, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import { Alert, Dropzone, Meter, SavedNote, StatTile, SubmitButton, VerdictBanner } from "../ui";
import { baseName, downloadFile, getErrorMessage, savePrediction } from "../utils";

const SERVICE = "network analyser";

const getCategory = (row) =>
  String(row?.Predicted_Attack_Category ?? row?.prediction ?? row?.label ?? "Unknown");

const isBenign = (category) => category.toLowerCase() === "benign";

export default function NetworkPanel() {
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
      const res = await axios.post(API_ENDPOINTS.NETWORK_ANALYSER, formData, { timeout: 60000 });
      const predictions = Array.isArray(res.data?.predictions) ? res.data.predictions : [];
      if (!predictions.length) {
        setError(`The ${SERVICE} didn't return any predictions for this file.`);
        return;
      }

      const counts = predictions.reduce((acc, row) => {
        const category = getCategory(row);
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {});
      const breakdown = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const total = predictions.length;
      const threats = breakdown
        .filter(([category]) => !isBenign(category))
        .reduce((sum, [, n]) => sum + n, 0);
      const mostCommon = breakdown[0][0];

      setResult({ predictions, breakdown, total, threats, mostCommon, fileName: file.name });
      savePrediction({ url: file.name, prediction: mostCommon });
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, SERVICE));
    } finally {
      setLoading(false);
    }
  };

  const verdict = (() => {
    if (!result) return null;
    const share = result.threats / result.total;
    if (result.threats === 0)
      return { tone: "safe", icon: ShieldCheck, title: "All traffic looks benign" };
    if (share > 0.5)
      return { tone: "danger", icon: ShieldAlert, title: "Malicious traffic detected" };
    return { tone: "warning", icon: TriangleAlert, title: "Some suspicious flows" };
  })();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Dropzone
        accept=".csv"
        title="Drop a network traffic CSV"
        hint="One network flow per row, with the feature columns the model was trained on."
        onFiles={pickFile}
        file={file}
        onClear={() => pickFile([null])}
      />

      <SubmitButton loading={loading} disabled={!file} loadingText="Analyzing traffic…">
        Analyze traffic
      </SubmitButton>

      {error && <Alert title="Analysis failed">{error}</Alert>}

      {result && (
        <div className="space-y-5">
          <VerdictBanner tone={verdict.tone} icon={verdict.icon} title={verdict.title}>
            {result.threats} of {result.total} flows were classified as malicious. Most common
            class: <span className="font-semibold text-white">{result.mostCommon}</span>.
          </VerdictBanner>

          <div className="grid grid-cols-3 gap-3">
            <StatTile label="Flows analyzed" value={result.total} />
            <StatTile label="Malicious" value={result.threats} tone="danger" />
            <StatTile label="Benign" value={result.total - result.threats} tone="safe" />
          </div>

          <div className="space-y-3 p-4 rounded-md bg-ink-950 border border-white/10">
            <p className="text-sm font-semibold text-white/85">Breakdown by class</p>
            {result.breakdown.map(([category, count]) => (
              <Meter
                key={category}
                label={`${category} (${count})`}
                value={(count / result.total) * 100}
                tone={isBenign(category) ? "safe" : "danger"}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <SavedNote />
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  Papa.unparse(result.predictions),
                  `${baseName(result.fileName)}-predictions.csv`,
                  "text/csv"
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 font-semibold text-sm hover:bg-emerald-500/20 transition"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download results (CSV)
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
