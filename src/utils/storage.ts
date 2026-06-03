import type { Collection } from '../types/collection'

const STORAGE_KEY = 'postman_clone_collections'

export const loadCollections = (): Collection[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Collection[]) : []
  } catch {
    return []
  }
}

export const persistCollections = (collections: Collection[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collections))
}
