import type { HistoryEntry } from '../types/history'

const STORAGE_KEY = 'postman_clone_history'
const MAX_ENTRIES = 50

export const loadHistory = (): HistoryEntry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : []
  } catch {
    return []
  }
}

export const persistHistory = (history: HistoryEntry[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

export const addHistoryEntry = (
  history: HistoryEntry[],
  entry: HistoryEntry
): HistoryEntry[] => {
  const updated = [entry, ...history]
  return updated.slice(0, MAX_ENTRIES)
}
