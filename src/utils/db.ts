import { openDB, type IDBPDatabase } from 'idb'
import type { Collection } from '../types/collection'
import type { HistoryEntry } from '../types/history'
import type { Environment } from '../types/environment'

// ─── Schema ───────────────────────────────────────────────────────────────────

interface AppDB {
  collections: { key: 'data'; value: Collection[]    }
  history:     { key: 'data'; value: HistoryEntry[]  }
  environments:{ key: 'data'; value: Environment[]   }
  settings:    { key: string; value: string          }
}

const DB_NAME    = 'postman_clone_db'
const DB_VERSION = 1

let _db: IDBPDatabase<AppDB> | null = null

const getDB = async (): Promise<IDBPDatabase<AppDB>> => {
  if (_db) return _db
  _db = await openDB<AppDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('collections'))  db.createObjectStore('collections')
      if (!db.objectStoreNames.contains('history'))      db.createObjectStore('history')
      if (!db.objectStoreNames.contains('environments')) db.createObjectStore('environments')
      if (!db.objectStoreNames.contains('settings'))     db.createObjectStore('settings')
    },
  })
  return _db
}

// ─── Migración desde localStorage ────────────────────────────────────────────
// Si hay datos en localStorage los mueve a IndexedDB una sola vez.

const MIGRATED_KEY = 'postman_clone_idb_migrated'

const migrateFromLocalStorage = async (): Promise<void> => {
  if (localStorage.getItem(MIGRATED_KEY)) return

  const db = await getDB()

  const keys: Array<{ ls: string; store: keyof AppDB }> = [
    { ls: 'postman_clone_collections',  store: 'collections'  },
    { ls: 'postman_clone_history',      store: 'history'      },
    { ls: 'postman_clone_environments', store: 'environments' },
  ]

  for (const { ls, store } of keys) {
    const raw = localStorage.getItem(ls)
    if (raw) {
      try {
        await db.put(store as 'collections', JSON.parse(raw), 'data')
        localStorage.removeItem(ls)
      } catch { /* si falla, los datos originales siguen en localStorage */ }
    }
  }

  // Migrar active env id
  const activeEnv = localStorage.getItem('postman_clone_active_env')
  if (activeEnv) {
    await db.put('settings', activeEnv, 'activeEnvId')
    localStorage.removeItem('postman_clone_active_env')
  }

  // Migrar tema
  const theme = localStorage.getItem('postman_clone_theme')
  if (theme) {
    await db.put('settings', theme, 'theme')
    localStorage.setItem('postman_clone_theme', theme) // mantener en LS para el hook de tema
  }

  localStorage.setItem(MIGRATED_KEY, '1')
}

// ─── API pública ──────────────────────────────────────────────────────────────

export const dbReady = migrateFromLocalStorage()

const load = async <T>(store: keyof AppDB, fallback: T): Promise<T> => {
  await dbReady
  const db  = await getDB()
  const val = await db.get(store as 'collections', 'data') as T | undefined
  return val ?? fallback
}

const save = async <T>(store: keyof AppDB, value: T): Promise<void> => {
  const db = await getDB()
  await db.put(store as 'collections', value as Collection[], 'data')
}

// ── Collections ───────────────────────────────────────────────────────────────

export const loadCollectionsDB  = (): Promise<Collection[]>  => load('collections',  [])
export const saveCollectionsDB  = (v: Collection[])          => save('collections', v)

// ── History ───────────────────────────────────────────────────────────────────

export const loadHistoryDB   = (): Promise<HistoryEntry[]>  => load('history',  [])
export const saveHistoryDB   = (v: HistoryEntry[])          => save('history', v)

// ── Environments ──────────────────────────────────────────────────────────────

export const loadEnvironmentsDB  = (): Promise<Environment[]>  => load('environments',  [])
export const saveEnvironmentsDB  = (v: Environment[])          => save('environments', v)

// ── Settings (active env id) ──────────────────────────────────────────────────

export const loadActiveEnvIdDB = async (): Promise<string | null> => {
  await dbReady
  const db  = await getDB()
  const val = await db.get('settings', 'activeEnvId')
  return val ?? null
}

export const saveActiveEnvIdDB = async (id: string | null): Promise<void> => {
  const db = await getDB()
  if (id) await db.put('settings', id, 'activeEnvId')
  else    await db.delete('settings', 'activeEnvId')
}
