import type { KeyValuePair } from '../utils/helpers'
import type { AuthConfig } from './auth'
import type { BodyType } from './body'

export interface SavedRequest {
  id: string
  name: string
  method: string
  url: string
  headers: KeyValuePair[]
  queryParams: KeyValuePair[]
  body: string
  bodyType?: BodyType
  formData?: KeyValuePair[]
  auth?: AuthConfig
  timeoutSecs?: number
  description?: string
  isFavorite?: boolean
}

export interface Collection {
  id: string
  name: string
  requests: SavedRequest[]
}
