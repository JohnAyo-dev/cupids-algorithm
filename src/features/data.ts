import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteCandidate,
  deleteCriterion,
  deleteJournalEntry,
  listAssessments,
  listCandidates,
  listCriteria,
  listJournal,
  resetCriteria,
  saveAssessment,
  saveCandidate,
  saveCriterion,
  saveJournalEntry,
} from "../lib/storage";

export const queryKeys = {
  criteria: ["criteria"] as const,
  candidates: ["candidates"] as const,
  journal: ["journal"] as const,
  assessments: ["assessments"] as const,
};

export const useCriteria = () => useQuery({ queryKey: queryKeys.criteria, queryFn: listCriteria });
export const useCandidates = () => useQuery({ queryKey: queryKeys.candidates, queryFn: listCandidates });
export const useJournal = () => useQuery({ queryKey: queryKeys.journal, queryFn: listJournal });
export const useAssessments = () => useQuery({ queryKey: queryKeys.assessments, queryFn: listAssessments });

// Each mutation refreshes the list it affects, so screens never show stale data.
function useWrite<T>(fn: (value: T) => Promise<unknown>, key: readonly unknown[]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}

export const useSaveCandidate = () => useWrite(saveCandidate, queryKeys.candidates);
export const useDeleteCandidate = () => useWrite(deleteCandidate, queryKeys.candidates);
export const useSaveCriterion = () => useWrite(saveCriterion, queryKeys.criteria);
export const useDeleteCriterion = () => useWrite(deleteCriterion, queryKeys.criteria);
export const useResetCriteria = () => useWrite(() => resetCriteria(), queryKeys.criteria);
export const useSaveJournal = () => useWrite(saveJournalEntry, queryKeys.journal);
export const useDeleteJournal = () => useWrite(deleteJournalEntry, queryKeys.journal);
export const useSaveAssessment = () => useWrite(saveAssessment, queryKeys.assessments);
