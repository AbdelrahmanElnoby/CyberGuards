import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import { Alert, Dropzone, Meter, SavedNote, StatTile, SubmitButton } from "../ui";
import { TONES, getErrorMessage, savePrediction } from "../utils";

const SERVICE = "face detector";
const MAX_IMAGES = 10;

let nextId = 0;

export default function FacePanel() {
  // Each item keeps its object URL so thumbnails survive re-renders; we revoke them ourselves.
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((it) => URL.revokeObjectURL(it.url)), []);

  const addFiles = (files) => {
    setResult(null);
    const room = Math.max(MAX_IMAGES - items.length, 0);
    setError(files.length > room ? `You can analyze up to ${MAX_IMAGES} images at a time.` : "");
    const added = files.slice(0, room).map((file) => ({
      id: ++nextId,
      file,
      url: URL.createObjectURL(file),
    }));
    setItems([...items, ...added]);
  };

  const removeItem = (id) => {
    setResult(null);
    const gone = items.find((it) => it.id === id);
    if (gone) URL.revokeObjectURL(gone.url);
    setItems(items.filter((it) => it.id !== id));
  };

  const clearAll = () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
    setResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!items.length) {
      setError("Add at least one face image.");
      return;
    }

    const formData = new FormData();
    items.forEach((it) => formData.append("files", it.file));

    setLoading(true);
    try {
      const res = await axios.post(API_ENDPOINTS.FACE_PREDICT, formData, { timeout: 60000 });
      const results = Array.isArray(res.data?.results) ? res.data.results : [];
      // Results come back in upload order; fall back to the filename if that ever changes.
      setResult(
        results.map((r, i) => {
          const match =
            items[i]?.file.name === r.filename
              ? items[i]
              : items.find((it) => it.file.name === r.filename);
          return { ...r, preview: match?.url };
        })
      );
      results
        .filter((r) => r.label)
        .forEach((r) => savePrediction({ url: r.filename, prediction: r.label }));
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, SERVICE));
    } finally {
      setLoading(false);
    }
  };

  const fakeCount = result?.filter((r) => r.label?.toLowerCase() === "fake").length ?? 0;
  const realCount = result?.filter((r) => r.label?.toLowerCase() === "real").length ?? 0;
  const failedCount = result?.filter((r) => r.error).length ?? 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Dropzone
        accept="image/*"
        multiple
        title="Drop face photos"
        hint={`JPG, PNG or WebP. Up to ${MAX_IMAGES} images, one face per image works best.`}
        onFiles={addFiles}
      />

      {items.length > 0 && !result && (
        <div>
          <div className="flex items-center justify-between mb-2 text-sm">
            <p className="text-white/70">
              {items.length} image{items.length === 1 ? "" : "s"} selected
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="text-white/50 hover:text-white underline underline-offset-2"
            >
              Clear all
            </button>
          </div>
          <ul className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {items.map((it) => (
              <li key={it.id} className="relative group">
                <img
                  src={it.url}
                  alt={it.file.name}
                  className="w-full aspect-square object-cover rounded-md border border-white/15"
                />
                <button
                  type="button"
                  onClick={() => removeItem(it.id)}
                  aria-label={`Remove ${it.file.name}`}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white/80 hover:text-white hover:bg-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton loading={loading} disabled={!items.length} loadingText="Analyzing faces…">
          Analyze {items.length > 1 ? `${items.length} images` : "image"}
        </SubmitButton>
        {result && (
          <button
            type="button"
            onClick={clearAll}
            className="px-5 py-3.5 rounded-md border border-white/15 text-white/80 hover:bg-white/10 transition"
          >
            Start over
          </button>
        )}
      </div>

      {error && <Alert title="Couldn't analyze the images">{error}</Alert>}

      {result && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <StatTile label="Real" value={realCount} tone="safe" />
            <StatTile label="Fake" value={fakeCount} tone="danger" />
            <StatTile label="Unreadable" value={failedCount} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.map((r, i) => {
              const isFake = r.label?.toLowerCase() === "fake";
              const tone = TONES[r.error ? "neutral" : isFake ? "danger" : "safe"];
              return (
                <motion.div
                  key={`${r.filename}-${i}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`p-4 rounded-lg border-2 flex gap-4 ${tone.border} ${tone.bg}`}
                >
                  {r.preview && !r.error && (
                    <img
                      src={r.preview}
                      alt={r.filename}
                      className="w-24 h-24 object-cover rounded-md shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white/55 text-xs truncate" title={r.filename}>
                      {r.filename}
                    </p>
                    {r.error ? (
                      <p className="text-amber-300 text-sm mt-2">{r.error}</p>
                    ) : (
                      <>
                        <p className={`text-2xl font-bold ${tone.text}`}>{r.label}</p>
                        <p className="text-white/65 text-xs mb-3">
                          {((r.confidence ?? 0) * 100).toFixed(1)}% confidence
                        </p>
                        <div className="space-y-2">
                          <Meter label="Real" value={(r.probabilities?.real ?? 0) * 100} tone="safe" />
                          <Meter label="Fake" value={(r.probabilities?.fake ?? 0) * 100} tone="danger" />
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {realCount + fakeCount > 0 && <SavedNote />}
        </div>
      )}
    </form>
  );
}
