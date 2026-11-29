import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { analyzeResume } from "../lib/resume.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MatchScan — Resume ATS Score Checker" },
      { name: "description", content: "Upload your resume, paste a job description, and get an AI match score, missing keywords and 5 fixes." },
      { property: "og:title", content: "MatchScan — Resume ATS Score Checker" },
      { property: "og:description", content: "AI match score, matched and missing skills, and 5 suggestions for your resume." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(new Error("read failed"));
    r.readAsDataURL(file);
  });
}

function verdict(score: number) {
  if (score >= 80) return "Strong match";
  if (score >= 60) return "Good, with gaps";
  if (score >= 40) return "Needs work";
  return "Weak match";
}

function Index() {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [localError, setLocalError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const run = useServerFn(analyzeResume);
  const m = useMutation({ mutationFn: run });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    if (!file) return setLocalError("Please upload your resume PDF.");
    if (file.size > 5 * 1024 * 1024) return setLocalError("PDF must be under 5 MB.");
    if (jd.trim().length < 30) return setLocalError("Please paste a fuller job description.");
    m.mutate({ data: { pdfBase64: await toBase64(file), jobDescription: jd } });
  };

  const data = m.data;
  const result = data && "result" in data ? data.result : undefined;
  const error = localError || (data && "error" in data ? data.error : "") || (m.error ? "Something went wrong. Please try again." : "");

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-10 md:py-16">
        <header className="mb-10 border-b border-foreground pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">MatchScan · ATS check</p>
          <h1 className="mt-3 font-display text-5xl leading-[0.95] md:text-7xl">
            Will your resume <em className="text-primary">get past</em> the robot?
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Upload your resume and paste the job description. You'll get a match score out of 100, the skills you have, the ones you're missing, and five fixes.
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <form onSubmit={submit} className="space-y-6">
            <div>
              <label className="mb-2 block font-mono text-xs uppercase tracking-widest">01 · Resume (PDF)</label>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex w-full items-center justify-between gap-3 border-2 border-dashed border-foreground/40 bg-card px-4 py-6 text-left transition-colors hover:border-primary"
              >
                <span className="min-w-0 truncate">{file ? file.name : "Choose a PDF file…"}</span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">{file ? `${Math.round(file.size / 1024)} KB` : "max 5 MB"}</span>
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf"
                aria-label="Resume PDF"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div>
              <label htmlFor="jd" className="mb-2 block font-mono text-xs uppercase tracking-widest">02 · Job description</label>
              <textarea
                id="jd"
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                rows={12}
                placeholder="Paste the full job posting here…"
                className="w-full resize-y border-2 border-foreground/40 bg-card p-4 text-sm outline-hidden focus:border-primary"
              />
            </div>
            {error && <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={m.isPending}
              className="w-full bg-foreground px-6 py-4 font-mono text-sm uppercase tracking-widest text-background transition-colors hover:bg-primary disabled:opacity-60"
            >
              {m.isPending ? "Scanning your resume…" : "Check my match →"}
            </button>
          </form>

          <section aria-live="polite">
            {!result && !m.isPending && (
              <div className="flex h-full min-h-72 items-center justify-center border-2 border-foreground/15 p-8 text-center text-muted-foreground">
                Your report will appear here.
              </div>
            )}
            {m.isPending && (
              <div className="flex h-full min-h-72 flex-col items-center justify-center gap-4 border-2 border-foreground/15 p-8">
                <div className="h-1 w-48 overflow-hidden bg-muted"><div className="h-full w-1/3 animate-pulse bg-primary" /></div>
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Reading · comparing · scoring</p>
              </div>
            )}
            {result && (
              <div className="space-y-8">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-6 border-b border-foreground pb-6">
                  <div className="font-display text-8xl leading-none md:text-9xl" data-testid="score">
                    {result.score}<span className="text-3xl text-muted-foreground">/100</span>
                  </div>
                  <div className="min-w-0 pb-2">
                    <p className="font-mono text-xs uppercase tracking-widest text-primary">{verdict(result.score)}</p>
                    <div className="mt-2 h-2 w-full bg-muted"><div className="h-full bg-primary" style={{ width: `${result.score}%` }} /></div>
                    <p className="mt-3 text-sm text-muted-foreground">{result.summary}</p>
                  </div>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <SkillList title="Skills you have" items={result.matchedSkills} tone="match" />
                  <SkillList title="Missing keywords" items={result.missingSkills} tone="miss" />
                </div>
                <div>
                  <h2 className="mb-3 font-mono text-xs uppercase tracking-widest">5 ways to improve</h2>
                  <ol className="space-y-3">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 border-t border-foreground/15 pt-3">
                        <span className="font-display text-2xl text-primary">{i + 1}</span>
                        <span className="text-sm leading-relaxed">{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function SkillList({ title, items, tone }: { title: string; items: string[]; tone: "match" | "miss" }) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-xs uppercase tracking-widest">{title} · {items.length}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.length === 0 && <li className="text-sm text-muted-foreground">None</li>}
        {items.map((s) => (
          <li
            key={s}
            className={tone === "match" ? "bg-primary/15 px-2.5 py-1 text-sm text-foreground" : "border border-destructive/60 px-2.5 py-1 text-sm text-destructive"}
          >
            {tone === "match" ? "✓ " : "+ "}{s}
          </li>
        ))}
      </ul>
    </div>
  );
}
