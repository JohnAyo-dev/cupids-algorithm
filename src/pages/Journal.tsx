import { useMemo, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useCandidates, useDeleteJournal, useJournal, useSaveJournal } from "../features/data";
import { JOURNAL_CATEGORIES, type JournalEntry, type JournalCategory } from "../lib/exportSchema";

const CATEGORY_LABEL: Record<JournalCategory, string> = {
  reflection: "Reflection",
  observation: "Observation",
  conversation: "Conversation",
  value: "Something I value",
};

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
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [entries, query, category]);

  const current = entries.find((e) => e.id === selected);

  return (
    <>
      <PageHeader title="Journal" intro="Private reflections. These stay on this device unless you choose to sync them." />

      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <Card>
          <div className="grid gap-3">
            <Button onClick={() => setSelected("new")}>New entry</Button>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your entries"
                   aria-label="Search entries" className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
            <select value={category} onChange={(e) => setCategory(e.target.value as JournalCategory | "all")}
                    aria-label="Filter by category" className="rounded-xl border border-line bg-ivory px-3 py-3 text-ink">
              <option value="all">All categories</option>
              {JOURNAL_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select>
          </div>
          <ul className="mt-5 grid gap-2">
            {isLoading && <li className="text-muted">Loading…</li>}
            {!isLoading && visible.length === 0 && <li className="text-muted">No entries yet.</li>}
            {visible.map((e) => (
              <li key={e.id}>
                <button onClick={() => setSelected(e.id)}
                        className={`w-full text-left rounded-2xl border p-3 min-h-11 ${selected === e.id ? "border-burgundy bg-blush" : "border-line"}`}>
                  <span className="block font-semibold">{e.title || "Untitled"}</span>
                  <span className="block text-xs text-muted">{CATEGORY_LABEL[e.category]} · {new Date(e.createdAt).toLocaleDateString()}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div>
          {selected === null && <p className="text-muted">Choose an entry, or start a new one.</p>}
          {selected === "new" && <Editor key="new" candidates={candidates} onDone={() => setSelected(null)} />}
          {current && <Editor key={current.id} entry={current} candidates={candidates} onDone={() => setSelected(null)} />}
        </div>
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
  const [title, setTitle] = useState(entry?.title ?? "");
  const [content, setContent] = useState(entry?.content ?? "");
  const [cat, setCat] = useState<JournalCategory>(entry?.category ?? "reflection");
  const [candidateId, setCandidateId] = useState(entry?.candidateId ?? "");
  const [armedDelete, setArmedDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!content.trim() && !title.trim()) {
      setError("Write a title or a few words first.");
      return;
    }
    const now = new Date().toISOString();
    try {
      await save.mutateAsync({
        id: entry?.id ?? crypto.randomUUID(),
        title: title.trim(),
        content: content.trim(),
        category: cat,
        candidateId: candidateId || undefined,
        createdAt: entry?.createdAt ?? now,
        updatedAt: now,
      });
      onDone();
    } catch {
      setError("We couldn't save this on your device.");
    }
  };

  const destroy = async () => {
    if (!entry) return;
    if (!armedDelete) {
      setArmedDelete(true);
      setTimeout(() => setArmedDelete(false), 4000);
      return;
    }
    await remove.mutateAsync(entry.id);
    onDone();
  };

  return (
    <Card>
      <div className="grid gap-4">
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Title"
               aria-label="Entry title" className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink text-lg" />
        <div className="grid gap-3 md:grid-cols-2">
          <select value={cat} onChange={(e) => setCat(e.target.value as JournalCategory)} aria-label="Category"
                  className="rounded-xl border border-line bg-ivory px-3 py-3 text-ink">
            {JOURNAL_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
          <select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} aria-label="Linked person"
                  className="rounded-xl border border-line bg-ivory px-3 py-3 text-ink">
            <option value="">Not linked to anyone</option>
            {candidates.map((c) => <option key={c.id} value={c.id}>{c.alias}</option>)}
          </select>
        </div>
        <textarea value={content} maxLength={20000} onChange={(e) => setContent(e.target.value)} rows={10}
                  placeholder="What's on your mind?" aria-label="Entry content"
                  className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
        {error && <p role="alert" className="text-burgundy text-sm">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <Button onClick={submit} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save entry"}</Button>
          {entry && (
            <Button variant="ghost" onClick={destroy}>{armedDelete ? "Tap again to delete" : "Delete"}</Button>
          )}
        </div>
      </div>
    </Card>
  );
}
