import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { useCandidates, useDeleteJournal, useJournal, useSaveJournal } from "../features/data";
import { JOURNAL_CATEGORIES, type JournalEntry, type JournalCategory } from "../lib/exportSchema";

const CATEGORY_LABEL: Record<JournalCategory, string> = {
  reflection: "Reflection",
  observation: "Observation",
  conversation: "Conversation",
  value: "Something I value",
};

const PALETTE = [
  { name: "lemon", bg: "#FFF7A8", ink: "#4a3f12" },
  { name: "peach", bg: "#FFDCC9", ink: "#4a2f28" },
  { name: "mint", bg: "#D9F2D9", ink: "#1f3a2a" },
  { name: "lilac", bg: "#E6D9FF", ink: "#34284a" },
  { name: "sky", bg: "#D8EEFF", ink: "#1f3345" },
  { name: "rose", bg: "#F6D6DE", ink: "#4a2330" },
];

function pickColor() { return PALETTE[Math.floor(Math.random() * PALETTE.length)].name; }
function colorFor(name?: string) { return PALETTE.find((p) => p.name === name) ?? PALETTE[0]; }
function pickRotation() { return Math.round(((Math.random() * 6) - 3) * 10) / 10; }

export function Journal() {
  const { data: entries = [], isLoading } = useJournal();
  const { data: candidates = [] } = useCandidates();
  const [selected, setSelected] = useState<string | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<JournalCategory | "all">("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((e) => category === "all" || e.category === category)
      .filter((e) => !q || e.title.toLowerCase().includes(q) || e.content.toLowerCase().includes(q))
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt.localeCompare(a.updatedAt));
  }, [entries, query, category]);

  const current = entries.find((e) => e.id === selected);

  return (
    <>
      <PageHeader title="Journal" intro="Private reflections on sticky notes. They stay on this device unless you choose to sync them." />

      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <Button onClick={() => setSelected("new")} className="shadow-md">+ New sticky note</Button>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes"
               aria-label="Search entries" className="rounded-full border border-line bg-surface px-4 py-3 text-ink min-h-11 w-full sm:w-64" />
        <select value={category} onChange={(e) => setCategory(e.target.value as JournalCategory | "all")}
                aria-label="Filter by category" className="rounded-full border border-line bg-surface px-4 py-3 text-ink min-h-11">
          <option value="all">All categories</option>
          {JOURNAL_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>
      </div>

      {selected !== null && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-ink/25 backdrop-blur-[2px] animate-fade" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="w-full max-w-2xl animate-pop">
            {selected === "new" && <Editor key="new" candidates={candidates} onDone={() => setSelected(null)} />}
            {current && <Editor key={current.id} entry={current} candidates={candidates} onDone={() => setSelected(null)} />}
          </div>
        </div>
      )}

      {isLoading && <p className="text-muted">Loading…</p>}
      {!isLoading && visible.length === 0 && (
        <button onClick={() => setSelected("new")} className="w-full max-w-sm mx-auto block rounded-sm p-8 text-left sticky-note animate-rise" style={{ background: "#FFF7A8", color: "#4a3f12", ["--rot" as string]: "-1.5deg" }}>
          <p className="font-display text-2xl">Your first note</p>
          <p className="mt-2 text-sm opacity-80">Tap to write what's on your mind…</p>
        </button>
      )}

      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 [column-fill:_balance]">
        {visible.map((e, i) => {
          const c = colorFor(e.color);
          return (
            <button key={e.id} onClick={() => setSelected(e.id)}
              className="sticky-note relative mb-5 w-full text-left p-5 break-inside-avoid animate-rise block"
              style={{ background: c.bg, color: c.ink, ["--rot" as string]: `${e.rotation ?? 0}deg`, animationDelay: `${Math.min(i, 10) * 40}ms` } as CSSProperties}>
              {e.pinned && <span className="absolute top-3 right-3 text-[10px] uppercase tracking-wide font-semibold opacity-70">Pinned</span>}
              <span className="block font-display text-2xl leading-tight pr-10">{e.title || "Untitled"}</span>
              <p className="mt-3 text-sm whitespace-pre-wrap line-clamp-6 opacity-90">{e.content || "…"}</p>
              <div className="mt-4 flex items-center justify-between gap-2 text-[11px] uppercase tracking-wide opacity-70">
                <span>{CATEGORY_LABEL[e.category]}</span>
                <span>{new Date(e.updatedAt).toLocaleDateString()}</span>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}

function Editor({ entry, candidates, onDone }: {
  entry?: JournalEntry;
  candidates: { id: string; alias: string }[];
  onDone: () => void;
}) {
  const save = useSaveJournal();
  const remove = useDeleteJournal();
  const [id] = useState(entry?.id ?? crypto.randomUUID());
  const [title, setTitle] = useState(entry?.title ?? "");
  const [content, setContent] = useState(entry?.content ?? "");
  const [cat, setCat] = useState<JournalCategory>(entry?.category ?? "reflection");
  const [candidateId, setCandidateId] = useState(entry?.candidateId ?? "");
  const [color, setColor] = useState(entry?.color ?? pickColor());
  const [rotation] = useState(entry?.rotation ?? pickRotation());
  const [pinned, setPinned] = useState(Boolean(entry?.pinned));
  const [createdAt] = useState(entry?.createdAt ?? new Date().toISOString());
  const [armedDelete, setArmedDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const lastSaved = useRef("");
  const createdRef = useRef(Boolean(entry));
  const c = colorFor(color);

  const snapshot = JSON.stringify({ title, content, cat, candidateId, color, pinned });

  useEffect(() => {
    if (snapshot === lastSaved.current) return;
    if (!title.trim() && !content.trim()) return;
    const timer = setTimeout(async () => {
      setStatus("saving");
      try {
        const now = new Date().toISOString();
        await save.mutateAsync({
          id, title: title.trim(), content: content.trim(), category: cat,
          candidateId: candidateId || undefined, color, rotation, pinned,
          createdAt, updatedAt: now,
        });
        lastSaved.current = snapshot;
        setStatus("saved");
        setError(null);
        if (!createdRef.current) { createdRef.current = true; }
      } catch { setStatus("idle"); setError("We couldn't save this on your device."); }
    }, 700);
    return () => clearTimeout(timer);
  }, [snapshot, candidateId, cat, color, content, createdAt, id, pinned, rotation, save, title]);

  const destroy = async () => {
    if (!createdRef.current) { onDone(); return; }
    if (!armedDelete) { setArmedDelete(true); setTimeout(() => setArmedDelete(false), 4000); return; }
    await remove.mutateAsync(id);
    onDone();
  };

  return (
    <div className="sticky-note relative p-6 md:p-8" style={{ background: c.bg, color: c.ink, ["--rot" as string]: "0deg" } as CSSProperties}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] opacity-70">{createdRef.current ? "Edit note" : "New note"}</p>
          <p className="text-[11px] opacity-60 mt-1">Created {new Date(createdAt).toLocaleString()} {status === "saving" ? "· Saving…" : status === "saved" ? "· Saved" : ""}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setPinned((v) => !v)} className="text-sm underline opacity-70 hover:opacity-100 min-h-11 px-2">{pinned ? "Unpin" : "Pin"}</button>
          <button onClick={onDone} className="text-sm underline opacity-70 hover:opacity-100 min-h-11 px-2">Close</button>
        </div>
      </div>
      <div className="grid gap-4">
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Title"
               aria-label="Entry title" className="rounded-none border-0 border-b border-black/15 bg-transparent px-0 py-2 text-2xl font-display placeholder:opacity-50 focus:outline-none focus:border-black/40" />
        <textarea value={content} maxLength={20000} onChange={(e) => setContent(e.target.value)} rows={8}
                  placeholder="What's on your mind?" aria-label="Entry content"
                  className="rounded-none border-0 bg-transparent px-0 py-2 text-base leading-relaxed placeholder:opacity-50 focus:outline-none resize-y min-h-40" />
        <div className="grid gap-3 md:grid-cols-2">
          <select value={cat} onChange={(e) => setCat(e.target.value as JournalCategory)} aria-label="Category"
                  className="rounded-xl border border-black/10 bg-white/40 px-3 py-3">
            {JOURNAL_CATEGORIES.map((c2) => <option key={c2} value={c2}>{CATEGORY_LABEL[c2]}</option>)}
          </select>
          <select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} aria-label="Linked person"
                  className="rounded-xl border border-black/10 bg-white/40 px-3 py-3">
            <option value="">Not linked to anyone</option>
            {candidates.map((p) => <option key={p.id} value={p.id}>{p.alias}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs uppercase tracking-wide opacity-70 mr-1">Colour</span>
          {PALETTE.map((p) => (
            <button key={p.name} type="button" aria-label={p.name} onClick={() => setColor(p.name)}
              className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${color === p.name ? "border-black/50 scale-110" : "border-black/10"}`}
              style={{ background: p.bg }} />
          ))}
        </div>
        {error && <p role="alert" className="text-burgundy text-sm font-medium">{error}</p>}
        <div className="flex flex-wrap gap-3 pt-2">
          <Button variant="ghost" onClick={destroy}>{createdRef.current ? (armedDelete ? "Tap again to delete" : "Delete") : "Discard"}</Button>
          <span className="self-center text-xs opacity-70">Changes save automatically.</span>
        </div>
      </div>
    </div>
  );
}



