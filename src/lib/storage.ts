import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { DEFAULT_CRITERIA } from "./criteria";
import {
  EXPORT_FORMAT,
  EXPORT_VERSION,
  type AssessmentResult,
  type Candidate,
  type Consent,
  type Criterion,
  type ExportFile,
  type JournalEntry,
  type Profile,
} from "./exportSchema";

export const DB_NAME = "cupids-algorithm";
// Bump for every schema change, and add an upgrade step for it (see docs/migrations.md).
export const DB_VERSION = 2;

interface CupidDB extends DBSchema {
  profile: { key: string; value: Profile };
  consents: { key: string; value: Consent };
  criteria: { key: string; value: Criterion };
  candidates: { key: string; value: Candidate };
  journal: { key: string; value: JournalEntry };
  assessments: { key: string; value: AssessmentResult };
}

const STORES = ["profile", "consents", "criteria", "candidates", "journal", "assessments"] as const;

let dbPromise: Promise<IDBPDatabase<CupidDB>> | null = null;

function db(): Promise<IDBPDatabase<CupidDB>> {
  dbPromise ??= openDB<CupidDB>(DB_NAME, DB_VERSION, {
    upgrade(database, oldVersion, _newVersion, transaction) {
      if (!database.objectStoreNames.contains("profile")) database.createObjectStore("profile", { keyPath: "id" });
      if (!database.objectStoreNames.contains("consents")) database.createObjectStore("consents", { keyPath: "type" });
      if (!database.objectStoreNames.contains("criteria")) database.createObjectStore("criteria", { keyPath: "id" });
      if (!database.objectStoreNames.contains("candidates")) database.createObjectStore("candidates", { keyPath: "id" });
      if (!database.objectStoreNames.contains("journal")) database.createObjectStore("journal", { keyPath: "id" });
      if (!database.objectStoreNames.contains("assessments")) database.createObjectStore("assessments", { keyPath: "id" });
      // v2 changed the candidate shape. Phase 2 shipped no screen that wrote candidates, so no real records exist to migrate.
      if (oldVersion > 0 && oldVersion < 2) void transaction.objectStore("candidates").clear();
    },
  });
  return dbPromise;
}

const DEFAULT_ORDER = new Map(DEFAULT_CRITERIA.map((c, i) => [c.id, i]));

function sortCriteria(list: Criterion[]): Criterion[] {
  return [...list].sort(
    (a, b) => (DEFAULT_ORDER.get(a.id) ?? 999) - (DEFAULT_ORDER.get(b.id) ?? 999) || a.name.localeCompare(b.name)
  );
}

export async function getProfile(): Promise<Profile | undefined> {
  return (await db()).get("profile", "me");
}

export async function saveProfile(profile: Profile): Promise<void> {
  await (await db()).put("profile", profile);
}

export async function getConsents(): Promise<Consent[]> {
  return (await db()).getAll("consents");
}

export async function saveConsent(consent: Consent): Promise<void> {
  await (await db()).put("consents", consent);
}

// Criteria are seeded with the PRD defaults the first time they're read.
export async function listCriteria(): Promise<Criterion[]> {
  const database = await db();
  const existing = await database.getAll("criteria");
  if (existing.length > 0) return sortCriteria(existing);
  await resetCriteria();
  return sortCriteria(DEFAULT_CRITERIA);
}

export async function saveCriterion(criterion: Criterion): Promise<void> {
  await (await db()).put("criteria", criterion);
}

export async function deleteCriterion(id: string): Promise<void> {
  await (await db()).delete("criteria", id);
}

export async function resetCriteria(): Promise<void> {
  const database = await db();
  const tx = database.transaction("criteria", "readwrite");
  await tx.objectStore("criteria").clear();
  for (const c of DEFAULT_CRITERIA) await tx.objectStore("criteria").put(c);
  await tx.done;
}

export async function listCandidates(): Promise<Candidate[]> {
  return (await db()).getAll("candidates");
}

export async function saveCandidate(candidate: Candidate): Promise<void> {
  await (await db()).put("candidates", candidate);
}

export async function deleteCandidate(id: string): Promise<void> {
  await (await db()).delete("candidates", id);
}

export async function listJournal(): Promise<JournalEntry[]> {
  return (await db()).getAll("journal");
}

export async function saveJournalEntry(entry: JournalEntry): Promise<void> {
  await (await db()).put("journal", entry);
}

export async function deleteJournalEntry(id: string): Promise<void> {
  await (await db()).delete("journal", id);
}

export async function listAssessments(): Promise<AssessmentResult[]> {
  return (await db()).getAll("assessments");
}

export async function saveAssessment(result: AssessmentResult): Promise<void> {
  await (await db()).put("assessments", result);
}

export async function exportAll(): Promise<ExportFile> {
  const [profile, consents, criteria, candidates, journal, assessments] = await Promise.all([
    getProfile(),
    getConsents(),
    listCriteria(),
    listCandidates(),
    listJournal(),
    listAssessments(),
  ]);
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    data: { profile: profile ?? null, consents, criteria, candidates, journal, assessments },
  };
}

// Replaces everything on this device. The UI must confirm first.
export async function importAll(file: ExportFile): Promise<void> {
  const database = await db();
  const tx = database.transaction([...STORES], "readwrite");
  for (const store of STORES) await tx.objectStore(store).clear();
  if (file.data.profile) await tx.objectStore("profile").put(file.data.profile);
  for (const c of file.data.consents) await tx.objectStore("consents").put(c);
  for (const c of file.data.criteria) await tx.objectStore("criteria").put(c);
  for (const c of file.data.candidates) await tx.objectStore("candidates").put(c);
  for (const j of file.data.journal) await tx.objectStore("journal").put(j);
  for (const a of file.data.assessments) await tx.objectStore("assessments").put(a);
  await tx.done;
}

// Deletes all private data on this device.
export async function wipeAll(): Promise<void> {
  const database = await db();
  const tx = database.transaction([...STORES], "readwrite");
  for (const store of STORES) await tx.objectStore(store).clear();
  await tx.done;
}
