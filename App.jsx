import { useCallback, useEffect, useState } from "react";

const TABS = [
  { id: "gherkin", label: "Gherkin / BDD" },
  { id: "playwright", label: "Playwright (Python)" },
  { id: "gaps", label: "Coverage gaps" },
];

export default function App() {
  const [input, setInput] = useState("");
  const [samplePath, setSamplePath] = useState("");
  const [sampleLoading, setSampleLoading] = useState(true);
  const [sampleError, setSampleError] = useState("");

  const [activeTab, setActiveTab] = useState("gherkin");
  const [gherkin, setGherkin] = useState("");
  const [playwright, setPlaywright] = useState("");
  const [gaps, setGaps] = useState("");
  const [savedPaths, setSavedPaths] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setSampleLoading(true);
      setSampleError("");
      try {
        const res = await fetch("/api/sample-feature");
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.detail || res.statusText || "Failed to load sample");
        }
        if (!cancelled) {
          setInput(data.content || "");
          setSamplePath(data.source_path || "");
        }
      } catch (e) {
        if (!cancelled) {
          setSampleError(e.message || String(e));
        }
      } finally {
        if (!cancelled) setSampleLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadSampleAgain = useCallback(async () => {
    setSampleLoading(true);
    setSampleError("");
    try {
      const res = await fetch("/api/sample-feature");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || res.statusText);
      setInput(data.content || "");
      setSamplePath(data.source_path || "");
    } catch (e) {
      setSampleError(e.message || String(e));
    } finally {
      setSampleLoading(false);
    }
  }, []);

  const runGenerate = async () => {
    setError("");
    setLoading(true);
    setGherkin("");
    setPlaywright("");
    setGaps("");
    setSavedPaths(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature_text: input,
          save_to_disk: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data.detail === "string"
            ? data.detail
            : Array.isArray(data.detail)
              ? data.detail.map((d) => d.msg).join("; ")
              : res.statusText;
        throw new Error(msg || "Generate failed");
      }
      setGherkin(data.gherkin || "");
      setPlaywright(data.playwright || "");
      setGaps(data.gaps || "");
      setSavedPaths(data.saved_paths || {});
      setActiveTab("gherkin");
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const outputForTab = () => {
    if (activeTab === "gherkin") return gherkin;
    if (activeTab === "playwright") return playwright;
    return gaps;
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              AI test automation assistant
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Feature description → Gherkin → Playwright → coverage gaps (Gemini)
            </p>
          </div>
          <a
            href="/docs"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-emerald-400 hover:text-emerald-300"
          >
            API docs ↗
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-xl">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                Input — feature description
              </h2>
              <button
                type="button"
                onClick={loadSampleAgain}
                disabled={sampleLoading}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
              >
                {sampleLoading ? "Loading sample…" : "Reload from sample file"}
              </button>
            </div>
            {samplePath ? (
              <p className="mb-2 font-mono text-xs text-slate-500">{samplePath}</p>
            ) : null}
            {sampleError ? (
              <p className="mb-2 text-sm text-amber-400">
                Sample file: {sampleError} (you can still type or paste below)
              </p>
            ) : null}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="min-h-[320px] flex-1 resize-y rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-sm leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              placeholder="Paste a feature description, or use “Reload from sample file” to load examples/sample_feature.txt"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={runGenerate}
                disabled={loading || !input.trim()}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? "Generating…" : "Generate tests"}
              </button>
              {error ? <span className="text-sm text-red-400">{error}</span> : null}
            </div>
          </section>

          <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-xl">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Output
            </h2>
            <div className="mb-3 flex flex-wrap gap-1 rounded-lg bg-slate-950 p-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                    activeTab === t.id
                      ? "bg-slate-800 text-white ring-1 ring-slate-600"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <pre className="max-h-[min(480px,55vh)] flex-1 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-emerald-100/90">
              {outputForTab() || (
                <span className="text-slate-600">
                  Run “Generate tests” to see {TABS.find((x) => x.id === activeTab)?.label} here.
                </span>
              )}
            </pre>
            {savedPaths && Object.keys(savedPaths).length > 0 ? (
              <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-400">
                <p className="mb-1 font-medium text-slate-300">Also saved to disk</p>
                <ul className="list-inside list-disc space-y-1 font-mono break-all">
                  {Object.entries(savedPaths).map(([k, v]) => (
                    <li key={k}>
                      <span className="text-slate-500">{k}:</span> {v}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </div>
      </main>
    </div>
  );
}
