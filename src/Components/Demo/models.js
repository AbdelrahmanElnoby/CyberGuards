import { Link2, Network, Mail, KeyRound, ScanFace } from "lucide-react";
import UrlPanel from "./panels/UrlPanel";
import NetworkPanel from "./panels/NetworkPanel";
import SpamPanel from "./panels/SpamPanel";
import PasswordPanel from "./panels/PasswordPanel";
import FacePanel from "./panels/FacePanel";

export const DEMO_MODELS = [
  {
    id: "url",
    name: "URL Detector",
    task: "Check a link",
    ask: "Is this link safe to open?",
    short: "Phishing links",
    description: "Check whether a link is legitimate, phishing or malware before you open it.",
    icon: Link2,
    accent: "brand",
    Panel: UrlPanel,
  },
  {
    id: "network",
    name: "Network Analyser",
    task: "Analyze network traffic",
    ask: "Is any of this traffic malicious?",
    short: "Traffic CSV",
    description: "Upload network flow records and classify each flow as benign or malicious.",
    icon: Network,
    accent: "mint",
    Panel: NetworkPanel,
  },
  {
    id: "spam",
    name: "Spam Detector",
    task: "Scan emails for spam",
    ask: "Which of these emails are spam?",
    short: "Email CSV",
    description: "Upload a batch of emails as CSV and find out which ones are spam.",
    icon: Mail,
    accent: "gold",
    Panel: SpamPanel,
  },
  {
    id: "password",
    name: "Password Checker",
    task: "Test a password",
    ask: "How strong is this password?",
    short: "Strength & crack time",
    description: "Score a password's strength and estimate how long it would take to crack.",
    icon: KeyRound,
    accent: "iris",
    Panel: PasswordPanel,
  },
  {
    id: "face",
    name: "Face Detector",
    task: "Check a face photo",
    ask: "Is this face real or fake?",
    short: "Real vs. fake",
    description: "Upload face photos and detect whether each one is real or fake.",
    icon: ScanFace,
    accent: "coral",
    Panel: FacePanel,
  },
];
