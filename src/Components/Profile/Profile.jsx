import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  Check,
  Clock,
  Copy,
  ExternalLink,
  History,
  MessageSquare,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BarChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "../../context/AuthContext";
import PageShell from "../Common/PageShell";
import { ACCENTS, CARD, INPUT, TONES } from "../Common/tones";
import { MODELS, VERDICT_ORDER, getVerdict } from "../../config/verdicts";

// Links our models flagged stay unclickable and are shown "defanged" so nobody opens them by accident.
const FLAGGED = ["PHISHING", "SUSPICIOUS", "MALWARE"];
const isWebUrl = (value) => /^https?:\/\//i.test(value || "");
const defang = (value) => value.replace(/^http/i, "hxxp").replace(/\./g, "[.]");

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
const UNITS = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];
const timeAgo = (date) => {
  const seconds = (new Date(date).getTime() - Date.now()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
};

const keyOf = (p) => `${p.url}|${p.date}|${p.prediction}`;

const SELECT =
  "px-3 py-2.5 rounded-md bg-ink-950 border border-white/15 text-white text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30";

const loadPredictions = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("predictions")) || [];
    return saved.map((item) => ({ ...item, prediction: String(item.prediction ?? "").toUpperCase() }));
  } catch {
    return [];
  }
};

function OverviewTile({ icon: Icon, label, value, sub, tone = "neutral", valueClassName = "text-3xl" }) {
  const t = TONES[tone];
  return (
    <div className={`${CARD} p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/60">{label}</p>
        <span className={`p-2 rounded-md ${t.bg} ${t.text} border ${t.border}`}>
          <Icon className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-3 font-bold ${valueClassName} ${tone === "neutral" ? "text-white" : t.text}`}>{value}</p>
      {sub && <p className="text-xs text-white/45 mt-1">{sub}</p>}
    </div>
  );
}

function VerdictBadge({ prediction }) {
  const t = TONES[getVerdict(prediction).tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold tracking-wide ${t.border} ${t.bg} ${t.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${t.bar}`} aria-hidden="true" />
      {prediction}
    </span>
  );
}

export default function ProfileDashboard() {
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();
  const [predictions, setPredictions] = useState(loadPredictions);
  const [filter, setFilter] = useState("all"); // a verdict in lower case, or "all"
  const [typeFilter, setTypeFilter] = useState("all"); // a key of MODELS, or "all"
  const [sortOrder, setSortOrder] = useState("desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) navigate("/login", { replace: true, state: { from: "/profile" } });
  }, [isLoggedIn, navigate]);

  const save = (next) => {
    setPredictions(next);
    if (next.length) localStorage.setItem("predictions", JSON.stringify(next));
    else localStorage.removeItem("predictions");
  };

  const deletePrediction = (prediction) => save(predictions.filter((p) => keyOf(p) !== keyOf(prediction)));

  const clearAllPredictions = () => {
    if (window.confirm("Delete your whole scan history? This can't be undone.")) save([]);
  };

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1500);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  const resetFilters = () => {
    setFilter("all");
    setTypeFilter("all");
    setSearchQuery("");
  };

  /* ---------- Overview (whole history) ---------- */
  const total = predictions.length;
  const threats = predictions.filter((p) => ["danger", "warning"].includes(getVerdict(p.prediction).tone)).length;
  const clean = predictions.filter((p) => getVerdict(p.prediction).tone === "safe").length;
  const lastScan = predictions.reduce(
    (latest, p) => (!latest || new Date(p.date) > new Date(latest) ? p.date : latest),
    null
  );

  const verdictCounts = predictions.reduce((acc, p) => {
    acc[p.prediction] = (acc[p.prediction] || 0) + 1;
    return acc;
  }, {});
  const chartData = [
    ...VERDICT_ORDER.filter((v) => verdictCounts[v]),
    ...Object.keys(verdictCounts).filter((v) => !VERDICT_ORDER.includes(v)),
  ].map((name) => ({ name, value: verdictCounts[name], fill: getVerdict(name).color }));

  const modelCounts = predictions.reduce((acc, p) => {
    const model = getVerdict(p.prediction).model;
    acc[model] = (acc[model] || 0) + 1;
    return acc;
  }, {});

  /* ---------- History list (filtered) ---------- */
  const verdictChips = [
    "all",
    ...[...VERDICT_ORDER, ...Object.keys(verdictCounts).filter((v) => !VERDICT_ORDER.includes(v))]
      .filter((v) => verdictCounts[v] || v.toLowerCase() === filter)
      .map((v) => v.toLowerCase()),
  ];

  const filteredPredictions = predictions
    .filter((p) => filter === "all" || p.prediction.toLowerCase() === filter)
    .filter((p) => typeFilter === "all" || getVerdict(p.prediction).model === typeFilter)
    .filter((p) => String(p.url ?? "").toLowerCase().includes(searchQuery.trim().toLowerCase()))
    .sort((a, b) =>
      sortOrder === "desc" ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date)
    );

  if (!isLoggedIn || !user) return null;

  const name = user.username || user.email || "there";

  return (
    <PageShell navProps={{ showProfile: false }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-6">
        {/* ===== HEADER ===== */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${CARD} p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6`}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 shrink-0 rounded-lg bg-brand-600 flex items-center justify-center text-2xl font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-white/45">Dashboard</p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight break-words">
                Welcome back, <span className="text-brand-300">{name}</span>
              </h1>
              {user.email && user.email !== name && (
                <p className="text-sm text-white/50 truncate">{user.email}</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/#scan"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md font-semibold bg-brand-600 hover:bg-brand-500 transition"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              New scan
            </Link>
            <Link
              to="/chatbot"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md font-semibold border border-brand-500/40 text-brand-200 hover:bg-brand-500/10 transition"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              Ask the assistant
            </Link>
          </div>
        </motion.section>

        {/* ===== OVERVIEW ===== */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Overview">
          <OverviewTile icon={Activity} label="Total scans" value={total} sub="Across all models" />
          <OverviewTile
            icon={ShieldAlert}
            label="Threats found"
            value={threats}
            tone="danger"
            sub={total ? `${Math.round((threats / total) * 100)}% of scans` : "No scans yet"}
          />
          <OverviewTile
            icon={ShieldCheck}
            label="Clean results"
            value={clean}
            tone="safe"
            sub={total ? `${Math.round((clean / total) * 100)}% of scans` : "No scans yet"}
          />
          <OverviewTile
            icon={Clock}
            label="Last scan"
            value={lastScan ? timeAgo(lastScan) : "—"}
            valueClassName="text-lg sm:text-2xl lg:text-3xl"
            sub={lastScan ? new Date(lastScan).toLocaleString() : "Run your first scan"}
          />
        </section>

        {total > 0 && (
          <section className="grid lg:grid-cols-3 gap-6">
            <div className={`${CARD} p-5 sm:p-6 lg:col-span-2`}>
              <h2 className="font-display text-lg font-semibold tracking-tight mb-4">Results by verdict</h2>
              {/* Horizontal bars keep every verdict label readable, even on a phone. */}
              <ResponsiveContainer width="100%" height={Math.max(160, chartData.length * 34 + 40)}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid horizontal={false} stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={92}
                    tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(117,146,243,0.08)" }}
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid rgba(117,146,243,0.3)",
                      borderRadius: 12,
                    }}
                    labelStyle={{ color: "#fff", fontWeight: 600 }}
                    itemStyle={{ color: "rgba(255,255,255,0.8)" }}
                  />
                  <Bar dataKey="value" name="Scans" radius={[0, 8, 8, 0]} maxBarSize={22}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className={`${CARD} p-5 sm:p-6`}>
              <h2 className="font-display text-lg font-semibold tracking-tight mb-4">Scans by model</h2>
              <ul className="space-y-2">
                {Object.entries(MODELS)
                  .filter(([id]) => id !== "other" || modelCounts.other)
                  .map(([id, model]) => {
                    const count = modelCounts[id] || 0;
                    const Icon = model.icon;
                    const a = ACCENTS[model.accent];
                    const active = typeFilter === id;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => setTypeFilter(active ? "all" : id)}
                          aria-pressed={active}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-md text-left transition ${
                            active ? "bg-brand-500/15 ring-1 ring-brand-400/50" : "hover:bg-white/5"
                          }`}
                        >
                          <span className={`p-2 rounded-lg ${a.chip}`}>
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="flex justify-between text-sm">
                              <span className="text-white/85 truncate">{model.label}</span>
                              <span className="text-white/60 tabular-nums">{count}</span>
                            </span>
                            <span className="block h-1.5 mt-1.5 rounded-full bg-white/10 overflow-hidden">
                              <span
                                className={`block h-full rounded-full ${a.bar}`}
                                style={{ width: `${total ? (count / total) * 100 : 0}%` }}
                              />
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
              </ul>
              <p className="text-xs text-white/40 mt-3">Select a model to filter your history.</p>
            </div>
          </section>
        )}

        {/* ===== HISTORY ===== */}
        <section className={`${CARD} p-4 sm:p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-lg font-semibold tracking-tight flex items-center gap-2">
              <History className="w-5 h-5 text-brand-300" aria-hidden="true" />
              Scan history
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs text-white/70 tabular-nums">
                {filteredPredictions.length}
                {filteredPredictions.length !== total && ` of ${total}`}
              </span>
            </h2>
            {total > 0 && (
              <button
                onClick={clearAllPredictions}
                className="px-3.5 py-2 rounded-md border border-red-500/40 text-red-300 text-sm font-semibold hover:bg-red-500/10 transition"
              >
                Clear history
              </button>
            )}
          </div>

          {total > 0 && (
            <div className="space-y-3 mb-5">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    placeholder="Search URLs and file names…"
                    aria-label="Search scan history"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`${INPUT} pl-10 pr-4 py-2.5 text-sm`}
                  />
                </div>
                <div className="flex gap-3">
                  <select
                    aria-label="Filter by model"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className={`${SELECT} flex-1 md:flex-none`}
                  >
                    <option value="all" className="bg-slate-900">All models</option>
                    {Object.entries(MODELS).map(([id, model]) => (
                      <option key={id} value={id} className="bg-slate-900">
                        {model.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Sort order"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className={`${SELECT} flex-1 md:flex-none`}
                  >
                    <option value="desc" className="bg-slate-900">Newest first</option>
                    <option value="asc" className="bg-slate-900">Oldest first</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap" role="group" aria-label="Filter by verdict">
                {verdictChips.map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wide transition ${
                      filter === f
                        ? "bg-brand-500 text-white"
                        : "bg-white/5 text-white/65 border border-white/10 hover:bg-white/10"
                    }`}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {total === 0 ? (
            <div className="text-center py-14">
              <div className="inline-flex p-4 rounded-lg bg-brand-500/10 text-brand-300 border border-brand-500/30 mb-4">
                <ShieldCheck className="w-8 h-8" aria-hidden="true" />
              </div>
              <p className="text-lg font-semibold">No scans yet</p>
              <p className="text-white/55 text-sm mt-1 mb-6">
                Run a scan and the result will show up here.
              </p>
              <Link
                to="/#scan"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md font-semibold bg-brand-600 hover:bg-brand-500 transition"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Run your first scan
              </Link>
            </div>
          ) : filteredPredictions.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-white/70">No scans match these filters.</p>
              <button
                onClick={resetFilters}
                className="mt-3 text-sm text-brand-300 hover:text-brand-200 underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/5 -mx-2">
              {filteredPredictions.map((p, index) => {
                const key = keyOf(p);
                const verdict = getVerdict(p.prediction);
                const ModelIcon = MODELS[verdict.model].icon;
                const web = isWebUrl(p.url);
                const flagged = web && FLAGGED.includes(p.prediction);
                return (
                  <motion.li
                    key={key}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index, 10) * 0.03 }}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 px-2 py-4 rounded-md hover:bg-white/[0.03]"
                  >
                    <div className="sm:w-32 shrink-0">
                      <VerdictBadge prediction={p.prediction} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`flex items-center gap-1.5 text-xs ${ACCENTS[MODELS[verdict.model].accent].text}`}>
                        <ModelIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        {MODELS[verdict.model].label}
                      </p>
                      <p className="font-mono text-sm text-brand-200 break-all mt-0.5">
                        {flagged ? defang(p.url) : p.url}
                      </p>
                      {flagged && (
                        <p className="text-xs text-red-300/80 mt-0.5">
                          Link disabled: flagged as {p.prediction.toLowerCase()}.
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <time
                        dateTime={p.date}
                        title={p.date ? new Date(p.date).toLocaleString() : undefined}
                        className="text-xs text-white/45 whitespace-nowrap"
                      >
                        {p.date ? timeAgo(p.date) : ""}
                      </time>
                      <div className="flex gap-1">
                        {/* Keep a slot for the open button so the columns line up on every row. */}
                        {!(web && !flagged) && <span className="w-8 hidden sm:block" aria-hidden="true" />}
                        {web && !flagged && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open URL"
                            aria-label={`Open ${p.url} in a new tab`}
                            className="p-2 rounded-lg text-white/55 hover:text-brand-300 hover:bg-white/10 transition"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          onClick={() => copyToClipboard(p.url, key)}
                          title={copiedKey === key ? "Copied" : "Copy"}
                          aria-label={copiedKey === key ? "Copied" : `Copy ${p.url}`}
                          className="p-2 rounded-lg text-white/55 hover:text-white hover:bg-white/10 transition"
                        >
                          {copiedKey === key ? (
                            <Check className="w-4 h-4 text-emerald-300" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => deletePrediction(p)}
                          title="Delete"
                          aria-label={`Delete scan of ${p.url}`}
                          className="p-2 rounded-lg text-white/55 hover:text-red-300 hover:bg-red-500/10 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </PageShell>
  );
}
