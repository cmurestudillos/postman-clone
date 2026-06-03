import type { KeyValuePair } from '../utils/helpers'
import type { AuthConfig } from './auth'
import type { BodyType } from './body'

export interface HistoryEntry {
  id: string
  timestamp: number
  method: string
  url: string
  status: number | null
  duration: number | null
  headers: KeyValuePair[]
  queryParams: KeyValuePair[]
  body: string
  bodyType?: BodyType
  formData?: KeyValuePair[]
  auth?: AuthConfig
  timeoutSecs?: number
}
