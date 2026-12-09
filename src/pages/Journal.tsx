import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { useCandidates, useDeleteJournal, useJournal, useSaveJournal } from "../features/data";
import { JOURNAL_CATEGORIES, type JournalEntry, type JournalCategory } from "../lib/exportSchema";

const CATEGORY_LABEL: Record<JournalCategory, string> = { reflection: "Reflection", observation: "Observation", conversation: "Conversation", value: "Something I value" };
const PALETTE = [
  { name: "lemon", bg: "#FFF7A8", ink: "#4a3f12" }, { name: "peach", bg: "#FFDCC9", ink: "#4a2f28" },
  { name: "mint", bg: "#D9F2D9", ink: "#1f3a2a" }, { name: "lilac", bg: "#E6D9FF", ink: "#34284a" },
  { name: "sky", bg: "#D8EEFF", ink: "#1f3345" }, { name: "rose", bg: "#F6D6DE", ink: "#4a2330" },
];
function colorFor(name?: string) { return PALETTE.find((p) => p.name === name) ?? PALETTE[0]; }
function rotationFor(id: string) { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return ((Math.abs(h) % 7) - 3) * 0.7; }

export function Journal() {
  const { data: entries = [], isLoading } = useJournal();
  const { data: candidates = [] } = useCandidates();
  const save = useSaveJournal();
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<JournalCategory | "all">("all");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => category === "all" || e.category === category)
      .filter((e) => !q || e.title.toLowerCase().includes(q) || e.content.toLowerCase().includes(q))
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt.localeCompare(a.updatedAt));
  }, [entries, query, category]);
  const current = entries.find((e) => e.id === selected);

  const createNote = async () => {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const entry: JournalEntry = { id, title: "", content: "", category: "reflection", color: PALETTE[Math.floor(Math.random() * PALETTE.length)].name, rotation: rotationFor(id), pinned: false, createdAt: now, updatedAt: now };
    try { await save.mutateAsync(entry); setSelected(id); } catch { /* mutation error is shown in the board */ }
  };

  const togglePin = async (entry: JournalEntry) => {
    try { await save.mutateAsync({ ...entry, pinned: !entry.pinned, updatedAt: new Date().toISOString() }); } catch { /* mutation error is shown in the board */ }
  };

  return <>
    <PageHeader title="Journal" intro="A private wall of thoughts. Your notes stay on this device unless you choose to sync them." />
    <div className="mb-7 flex flex-wrap items-center gap-3">
      <Button onClick={() => void createNote()} disabled={save.isPending}>+ New Note</Button>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes" aria-label="Search notes" className="min-h-11 w-full rounded-full border border-line bg-surface px-4 py-3 text-ink sm:w-64" />
      <select value={category} onChange={(e) => setCategory(e.target.value as JournalCategory | "all")} aria-label="Filter by category" className="min-h-11 rounded-full border border-line bg-surface px-4 py-3 text-ink">
        <option value="all">All categories</option>{JOURNAL_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
      </select>
    </div>
    {save.isError && <p role="alert" className="mb-4 text-sm text-burgundy">We couldn't save that change on this device. Please try again.</p>}
    {selected && current && <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-ink/25 p-4 backdrop-blur-[2px] animate-fade" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
      <div className="my-auto w-full max-w-2xl animate-pop"><Editor key={current.id} entry={current} candidates={candidates} onDone={() => setSelected(null)} /></div>
    </div>}
    {isLoading && <p className="text-muted">Loading notes…</p>}
    {!isLoading && visible.length === 0 && <button onClick={() => void createNote()} className="sticky-note relative mx-auto block w-full max-w-sm p-8 text-left animate-rise" style={{ background: "#FFF7A8", color: "#4a3f12", ["--rot" as string]: "-1.4deg" }}>
      <p className="font-display text-2xl">Your first note</p><p className="mt-2 text-sm opacity-80">Tap to write what's on your mind…</p>
    </button>}
    <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4 [column-fill:_balance]">
      {visible.map((entry, i) => {
        const color = colorFor(entry.color);
        return <article key={entry.id} className="relative mb-5 break-inside-avoid animate-rise" style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
          <button onClick={() => setSelected(entry.id)} className="sticky-note relative block w-full p-5 text-left" style={{ background: color.bg, color: color.ink, ["--rot" as string]: `${entry.rotation ?? rotationFor(entry.id)}deg` } as CSSProperties} aria-label={`Edit note ${entry.title || "Untitled"}`}>
            {entry.pinned && <span className="absolute right-4 top-3 text-xs font-semibold uppercase tracking-wide">Pinned</span>}
            <span className="block pr-3 font-display text-2xl leading-tight">{entry.title || "Untitled"}</span>
            <p className="mt-3 line-clamp-6 whitespace-pre-wrap text-sm opacity-90">{entry.content || "…"}</p>
            <div className="mt-4 grid gap-1 text-[10px] opacity-70"><span>{CATEGORY_LABEL[entry.category]}</span><span>Created {new Date(entry.createdAt).toLocaleDateString()} · Edited {new Date(entry.updatedAt).toLocaleDateString()}</span></div>
          </button>
          <button className="absolute bottom-2 right-3 z-10 min-h-11 px-2 text-xs underline" style={{ color: color.ink }} onClick={() => void togglePin(entry)} aria-label={entry.pinned ? "Unpin note" : "Pin note"}>{entry.pinned ? "Unpin" : "Pin"}</button>
        </article>;
      })}
    </div>
  </>;
}

function Editor({ entry, candidates, onDone }: { entry: JournalEntry; candidates: { id: string; alias: string }[]; onDone: () => void }) {
  const save = useSaveJournal();
  const saveEntry = save.mutateAsync;
  const remove = useDeleteJournal();
  const [title, setTitle] = useState(entry.title);
  const [content, setContent] = useState(entry.content);
  const [category, setCategory] = useState(entry.category);
  const [candidateId, setCandidateId] = useState(entry.candidateId ?? "");
  const [color, setColor] = useState(entry.color ?? PALETTE[0].name);
  const [pinned, setPinned] = useState(Boolean(entry.pinned));
  const [armedDelete, setArmedDelete] = useState(false);
  const [status, setStatus] = useState("Saved on this device");
  const selectedColor = colorFor(color);
  const snapshot = useMemo<JournalEntry>(() => ({ ...entry, title, content, category, candidateId: candidateId || undefined, color, pinned, rotation: entry.rotation ?? rotationFor(entry.id) }), [entry, title, content, category, candidateId, color, pinned]);

  useEffect(() => {
    if (snapshot.title === entry.title && snapshot.content === entry.content && snapshot.category === entry.category && snapshot.candidateId === entry.candidateId && snapshot.color === entry.color && snapshot.pinned === Boolean(entry.pinned) && entry.rotation !== undefined) return;
    setStatus("Saving…");
    const timer = window.setTimeout(() => {
      void saveEntry({ ...snapshot, updatedAt: new Date().toISOString() }).then(() => setStatus("Saved on this device")).catch(() => setStatus("Couldn't save. Your edits are still here; close to retry."));
    }, 500);
    return () => window.clearTimeout(timer);
  }, [snapshot, entry, saveEntry]);

  const close = async () => {
    await save.mutateAsync({ ...snapshot, updatedAt: new Date().toISOString() }).catch(() => undefined);
    onDone();
  };
  const destroy = async () => {
    if (!armedDelete) { setArmedDelete(true); window.setTimeout(() => setArmedDelete(false), 4000); return; }
    await remove.mutateAsync(entry.id);
    onDone();
  };

  return <div className="sticky-note relative p-6 md:p-8" style={{ background: selectedColor.bg, color: selectedColor.ink, ["--rot" as string]: "0deg" } as CSSProperties}>
    <div className="mb-4 flex items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-[0.18em] opacity-70">Edit sticky note</p><p role="status" className="mt-1 text-xs opacity-70">{status}</p></div><button onClick={() => void close()} className="min-h-11 px-2 text-sm underline opacity-70 hover:opacity-100">Done</button></div>
    <div className="grid gap-4">
      <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Note title" className="border-0 border-b border-black/15 bg-transparent px-0 py-2 text-2xl font-display placeholder:opacity-50 focus:outline-none focus:border-black/40" />
      <textarea value={content} maxLength={20000} onChange={(e) => setContent(e.target.value)} rows={10} placeholder="What's on your mind?" aria-label="Note body" className="min-h-48 resize-y border-0 bg-transparent px-0 py-2 text-base leading-relaxed placeholder:opacity-50 focus:outline-none" />
      <div className="grid gap-3 md:grid-cols-2">
        <select value={category} onChange={(e) => setCategory(e.target.value as JournalCategory)} aria-label="Category" className="rounded-xl border border-black/10 bg-white/40 px-3 py-3">{JOURNAL_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</select>
        <select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} aria-label="Linked person" className="rounded-xl border border-black/10 bg-white/40 px-3 py-3"><option value="">Not linked to anyone</option>{candidates.map((c) => <option key={c.id} value={c.id}>{c.alias}</option>)}</select>
      </div>
      <div className="flex flex-wrap items-center gap-2"><span className="mr-1 text-xs uppercase tracking-wide opacity-70">Colour</span>{PALETTE.map((p) => <button key={p.name} type="button" aria-label={`Use ${p.name} note colour`} aria-pressed={color === p.name} onClick={() => setColor(p.name)} className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${color === p.name ? "border-black" : "border-black/15"}`} style={{ background: p.bg }} />)}</div>
      <div className="flex flex-wrap gap-3"><Button variant="ghost" onClick={() => setPinned((v) => !v)}>{pinned ? "Unpin note" : "Pin note"}</Button><Button variant="ghost" onClick={() => void destroy()}>{armedDelete ? "Tap again to delete" : "Delete note"}</Button></div>
      <p className="text-xs opacity-70">Created {new Date(entry.createdAt).toLocaleString()} · Edited {new Date(entry.updatedAt).toLocaleString()}</p>
    </div>
  </div>;
}
