import { Link2, Network, Mail, KeyRound, ScanFace, CircleHelp } from "lucide-react";

/** The models a saved prediction can come from, in display order. */
export const MODELS = {
  url: { label: "URL Detector", icon: Link2, accent: "brand" },
  network: { label: "Network Analyser", icon: Network, accent: "mint" },
  spam: { label: "Spam Detector", icon: Mail, accent: "gold" },
  password: { label: "Password Checker", icon: KeyRound, accent: "iris" },
  face: { label: "Face Detector", icon: ScanFace, accent: "coral" },
  other: { label: "Other", icon: CircleHelp, accent: "sage" },
};

/** Every verdict the models return: which model it belongs to and how to colour it. */
// Chart colours are deliberately muted: still red / amber / green, but not candy-bright.
export const VERDICTS = {
  PHISHING: { model: "url", tone: "danger", color: "#cf7272" },
  SUSPICIOUS: { model: "url", tone: "warning", color: "#d0905e" },
  LEGITIMATE: { model: "url", tone: "safe", color: "#5fae8f" },
  MALWARE: { model: "network", tone: "warning", color: "#cfa456" },
  BENIGN: { model: "network", tone: "safe", color: "#6f9fd0" },
  SPAM: { model: "spam", tone: "danger", color: "#c97f93" },
  HAM: { model: "spam", tone: "safe", color: "#5aa6a0" },
  WEAK: { model: "password", tone: "danger", color: "#c96a6a" },
  MEDIUM: { model: "password", tone: "warning", color: "#c99a52" },
  STRONG: { model: "password", tone: "safe", color: "#58a379" },
  REAL: { model: "face", tone: "safe", color: "#6db58c" },
  FAKE: { model: "face", tone: "danger", color: "#c4687e" },
};

export const VERDICT_ORDER = Object.keys(VERDICTS);

const UNKNOWN = { model: "other", tone: "neutral", color: "#94a3b8" };

export const getVerdict = (prediction) => VERDICTS[String(prediction ?? "").toUpperCase()] ?? UNKNOWN;
