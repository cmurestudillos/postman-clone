import type { Environment } from '../types/environment'

const STORAGE_KEY = 'postman_clone_environments'
const ACTIVE_KEY  = 'postman_clone_active_env'

export const loadEnvironments = (): Environment[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Environment[]) : []
  } catch { return [] }
}

export const persistEnvironments = (envs: Environment[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envs))
}

export const loadActiveEnvId = (): string | null =>
  localStorage.getItem(ACTIVE_KEY)

export const persistActiveEnvId = (id: string | null): void => {
  if (id) localStorage.setItem(ACTIVE_KEY, id)
  else    localStorage.removeItem(ACTIVE_KEY)
}
