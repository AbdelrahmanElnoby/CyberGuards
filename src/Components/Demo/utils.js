/* Shared helpers for the demo panels (no components here). */

export { TONES } from "../Common/tones";

export const savePrediction = ({ url, prediction }) => {
  try {
    const saved = JSON.parse(localStorage.getItem("predictions")) || [];
    saved.push({
      url,
      prediction: String(prediction ?? "").toUpperCase(),
      date: new Date().toISOString(),
    });
    localStorage.setItem("predictions", JSON.stringify(saved));
  } catch (err) {
    console.error("Could not save prediction", err);
  }
};

/** Turns an axios error into a sentence a user can act on. */
export const getErrorMessage = (err, service) => {
  if (err?.code === "ECONNABORTED") {
    return `The ${service} took too long to respond. Try again, or use a smaller file.`;
  }
  if (!err?.response) {
    return `Couldn't reach the ${service}. It may be offline or blocking requests from this site.`;
  }

  const { status, data } = err.response;
  const detail = Array.isArray(data?.detail) ? data.detail[0]?.msg : data?.detail;

  if (status === 422 || status === 400) {
    return detail
      ? `The ${service} couldn't read that input: ${detail}`
      : `The ${service} couldn't read that input. Check the format and try again.`;
  }
  if (status >= 500) {
    return `The ${service} ran into an internal error (${status}). Please try again later.`;
  }
  return typeof detail === "string" && detail
    ? detail
    : `The ${service} returned an unexpected error (${status}).`;
};

export const downloadFile = (content, filename, type) => {
  const blob = new Blob([content], { type });
  const href = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
  setTimeout(() => window.URL.revokeObjectURL(href), 0);
};

export const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
};

/** Mirrors the <input accept> rule so dropped files get the same check as picked ones. */
export const matchesAccept = (file, accept) => {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .some((rule) => {
      if (rule.startsWith(".")) return name.endsWith(rule);
      if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
};

export const baseName = (filename) => filename.replace(/\.[^.]+$/, "");
