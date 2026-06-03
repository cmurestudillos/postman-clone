import { v4 as uuidv4 } from 'uuid'
import type { Collection, SavedRequest } from '../types/collection'
import type { KeyValuePair } from './helpers'
import type { AuthConfig } from '../types/auth'
import type { BodyType } from '../types/body'

// ─── Tipos Postman Collection v2.1 ───────────────────────────────────────────

interface PostmanKeyValue {
  key: string
  value: string
  disabled?: boolean
}

interface PostmanUrl {
  raw: string
  protocol?: string
  host?: string[]
  path?: string[]
  query?: PostmanKeyValue[]
}

interface PostmanAuthItem {
  key: string
  value: string
  type?: string
}

interface PostmanAuth {
  type: string
  bearer?:  PostmanAuthItem[]
  basic?:   PostmanAuthItem[]
  apikey?:  PostmanAuthItem[]
}

interface PostmanRequest {
  method: string
  header: PostmanKeyValue[]
  url: PostmanUrl | string
  body?: {
    mode?: string
    raw?: string
    formdata?: Array<PostmanKeyValue & { type?: string }>
    urlencoded?: PostmanKeyValue[]
    options?: unknown
  }
  auth?: PostmanAuth
}

interface PostmanItem {
  name: string
  request: PostmanRequest
  item?: PostmanItem[]
}

export interface PostmanCollection {
  info: { name: string; _postman_id?: string; schema?: string }
  item: PostmanItem[]
}

// ─── Helpers KV ──────────────────────────────────────────────────────────────

const rawUrl = (url: PostmanUrl | string): string =>
  typeof url === 'string' ? url : url.raw

const toKV = (items: PostmanKeyValue[]): KeyValuePair[] =>
  items
    .filter((h) => !h.disabled)
    .map((h) => ({ id: uuidv4(), keyItem: h.key, valueItem: h.value }))

const fromKV = (items: KeyValuePair[]): PostmanKeyValue[] =>
  items.filter((p) => p.keyItem).map((p) => ({ key: p.keyItem, value: p.valueItem }))

const flattenItems = (items: PostmanItem[]): PostmanItem[] =>
  items.flatMap((item) =>
    item.item && item.item.length > 0 ? flattenItems(item.item) : [item]
  )

// ─── Helpers Auth ─────────────────────────────────────────────────────────────

const findVal = (arr: PostmanAuthItem[] | undefined, key: string): string =>
  arr?.find((i) => i.key === key)?.value ?? ''

const authFromPostman = (auth?: PostmanAuth): AuthConfig | undefined => {
  if (!auth) return undefined
  switch (auth.type) {
    case 'bearer':
      return { type: 'bearer', bearerToken: findVal(auth.bearer, 'token') }
    case 'basic':
      return {
        type: 'basic',
        basicUsername: findVal(auth.basic, 'username'),
        basicPassword: findVal(auth.basic, 'password'),
      }
    case 'apikey': {
      const loc = findVal(auth.apikey, 'in')
      return {
        type: 'apikey',
        apiKeyName:     findVal(auth.apikey, 'key'),
        apiKeyValue:    findVal(auth.apikey, 'value'),
        apiKeyLocation: loc === 'query' ? 'query' : 'header',
      }
    }
  }
  return undefined
}

const authToPostman = (auth?: AuthConfig): PostmanAuth | undefined => {
  if (!auth || auth.type === 'none') return undefined
  switch (auth.type) {
    case 'bearer':
      return { type: 'bearer', bearer: [{ key: 'token', value: auth.bearerToken ?? '', type: 'string' }] }
    case 'basic':
      return {
        type: 'basic',
        basic: [
          { key: 'username', value: auth.basicUsername ?? '', type: 'string' },
          { key: 'password', value: auth.basicPassword ?? '', type: 'string' },
        ],
      }
    case 'apikey':
      return {
        type: 'apikey',
        apikey: [
          { key: 'key',   value: auth.apiKeyName     ?? '', type: 'string' },
          { key: 'value', value: auth.apiKeyValue     ?? '', type: 'string' },
          { key: 'in',    value: auth.apiKeyLocation  ?? 'header', type: 'string' },
        ],
      }
  }
}

// ─── URL builder ─────────────────────────────────────────────────────────────

function buildPostmanUrl(rawStr: string, queryParams: KeyValuePair[]): PostmanUrl {
  try {
    const u = new URL(rawStr)
    const queryFromParams = fromKV(queryParams)
    return {
      raw: rawStr,
      protocol: u.protocol.replace(':', ''),
      host: u.hostname.split('.'),
      path: u.pathname.split('/').filter(Boolean),
      query: queryFromParams.length > 0 ? queryFromParams : undefined,
    }
  } catch {
    return { raw: rawStr }
  }
}

// ─── Import: Postman v2.1 → Internal ─────────────────────────────────────────

export const fromPostman = (data: PostmanCollection): Collection => ({
  id: data.info._postman_id ?? uuidv4(),
  name: data.info.name,
  requests: flattenItems(data.item)
    .filter((item) => item.request)
    .map((item): SavedRequest => ({
      id: uuidv4(),
      name: item.name,
      method: item.request.method.toUpperCase(),
      url: rawUrl(item.request.url),
      headers: toKV(item.request.header ?? []),
      queryParams: typeof item.request.url === 'object'
        ? toKV(item.request.url.query ?? [])
        : [],
      body:     item.request.body?.raw ?? '',
      bodyType: (item.request.body?.mode === 'formdata'
        ? 'formdata'
        : item.request.body?.mode === 'urlencoded'
        ? 'urlencoded'
        : 'raw') as BodyType,
      formData: item.request.body?.mode === 'formdata'
        ? toKV(item.request.body.formdata ?? [])
        : item.request.body?.mode === 'urlencoded'
        ? toKV(item.request.body.urlencoded ?? [])
        : undefined,
      auth: authFromPostman(item.request.auth),
    })),
})

// ─── Tipos Insomnia v4 ───────────────────────────────────────────────────────

interface InsomniaHeader  { name: string; value: string; disabled?: boolean }
interface InsomniaParam   { name: string; value: string; disabled?: boolean }
interface InsomniaAuth    { type?: string; token?: string; username?: string; password?: string; key?: string; value?: string; addTo?: string }
interface InsomniaBody    { mimeType?: string; text?: string; params?: InsomniaParam[] }
interface InsomniaResource {
  _id: string
  _type: 'workspace' | 'request' | 'request_group'
  parentId?: string
  name: string
  method?: string
  url?: string
  headers?: InsomniaHeader[]
  parameters?: InsomniaParam[]
  body?: InsomniaBody
  authentication?: InsomniaAuth
}
interface InsomniaExport  { _type: string; __export_format?: number; resources: InsomniaResource[] }

// ─── Tipos Bruno v1 ──────────────────────────────────────────────────────────

interface BrunoParam  { name: string; value: string; enabled?: boolean }
interface BrunoHeader { name: string; value: string; enabled?: boolean }
interface BrunoAuth   { mode?: string; bearer?: { token?: string }; basic?: { username?: string; password?: string } }
interface BrunoBody   { mode?: string; json?: string; formUrlEncoded?: BrunoParam[]; multipartForm?: BrunoParam[] }
interface BrunoRequest { method: string; url: string; params?: BrunoParam[]; headers?: BrunoHeader[]; body?: BrunoBody; auth?: BrunoAuth }
interface BrunoItem   { type?: string; name: string; request?: BrunoRequest; items?: BrunoItem[] }
interface BrunoExport { version?: string; name: string; items: BrunoItem[] }

// ─── Helpers adicionales ──────────────────────────────────────────────────────

const insomniaAuth = (auth?: InsomniaAuth): AuthConfig | undefined => {
  if (!auth?.type || auth.type === 'none') return undefined
  if (auth.type === 'bearer') return { type: 'bearer', bearerToken: auth.token ?? '' }
  if (auth.type === 'basic')  return { type: 'basic', basicUsername: auth.username ?? '', basicPassword: auth.password ?? '' }
  if (auth.type === 'apikey') return { type: 'apikey', apiKeyName: auth.key ?? '', apiKeyValue: auth.value ?? '', apiKeyLocation: auth.addTo === 'queryParams' ? 'query' : 'header' }
  return undefined
}

const insomniaBody = (body?: InsomniaBody): { body: string; bodyType: BodyType; formData?: KeyValuePair[] } => {
  if (!body?.mimeType) return { body: '', bodyType: 'raw' }
  const mime = body.mimeType
  if (mime === 'application/x-www-form-urlencoded') return { body: '', bodyType: 'urlencoded', formData: (body.params ?? []).map(p => ({ id: uuidv4(), keyItem: p.name, valueItem: p.value })) }
  if (mime === 'multipart/form-data')               return { body: '', bodyType: 'formdata',   formData: (body.params ?? []).map(p => ({ id: uuidv4(), keyItem: p.name, valueItem: p.value })) }
  return { body: body.text ?? '', bodyType: 'raw' }
}

const brunoAuth = (auth?: BrunoAuth): AuthConfig | undefined => {
  if (!auth?.mode || auth.mode === 'none') return undefined
  if (auth.mode === 'bearer') return { type: 'bearer', bearerToken: auth.bearer?.token ?? '' }
  if (auth.mode === 'basic')  return { type: 'basic', basicUsername: auth.basic?.username ?? '', basicPassword: auth.basic?.password ?? '' }
  return undefined
}

const brunoBody = (body?: BrunoBody): { body: string; bodyType: BodyType; formData?: KeyValuePair[] } => {
  if (!body?.mode || body.mode === 'none') return { body: '', bodyType: 'raw' }
  if (body.mode === 'urlEncoded') return { body: '', bodyType: 'urlencoded', formData: (body.formUrlEncoded ?? []).map(p => ({ id: uuidv4(), keyItem: p.name, valueItem: p.value })) }
  if (body.mode === 'multipart') return { body: '', bodyType: 'formdata', formData: (body.multipartForm ?? []).map(p => ({ id: uuidv4(), keyItem: p.name, valueItem: p.value })) }
  return { body: body.json ?? '', bodyType: 'raw' }
}

const flattenBrunoItems = (items: BrunoItem[]): BrunoItem[] =>
  items.flatMap(i => i.items ? flattenBrunoItems(i.items) : [i])

// ─── Import: Insomnia v4 → Internal ──────────────────────────────────────────

export const fromInsomnia = (data: InsomniaExport): Collection => {
  const workspace = data.resources.find(r => r._type === 'workspace')
  const requests  = data.resources.filter(r => r._type === 'request' && r.url)
  const b = insomniaBody
  return {
    id:   uuidv4(),
    name: workspace?.name ?? 'Insomnia Import',
    requests: requests.map((r): SavedRequest => {
      const { body, bodyType, formData } = b(r.body)
      return {
        id:          uuidv4(),
        name:        r.name,
        method:      (r.method ?? 'GET').toUpperCase(),
        url:         r.url ?? '',
        headers:     (r.headers ?? []).filter(h => !h.disabled).map(h => ({ id: uuidv4(), keyItem: h.name, valueItem: h.value })),
        queryParams: (r.parameters ?? []).filter(p => !p.disabled).map(p => ({ id: uuidv4(), keyItem: p.name, valueItem: p.value })),
        body, bodyType, formData,
        auth: insomniaAuth(r.authentication),
      }
    }),
  }
}

// ─── Import: Bruno v1 → Internal ─────────────────────────────────────────────

export const fromBruno = (data: BrunoExport): Collection => ({
  id:   uuidv4(),
  name: data.name ?? 'Bruno Import',
  requests: flattenBrunoItems(data.items)
    .filter(i => i.request)
    .map((i): SavedRequest => {
      const req = i.request!
      const { body, bodyType, formData } = brunoBody(req.body)
      return {
        id:          uuidv4(),
        name:        i.name,
        method:      req.method.toUpperCase(),
        url:         req.url,
        headers:     (req.headers ?? []).filter(h => h.enabled !== false).map(h => ({ id: uuidv4(), keyItem: h.name, valueItem: h.value })),
        queryParams: (req.params  ?? []).filter(p => p.enabled !== false).map(p => ({ id: uuidv4(), keyItem: p.name, valueItem: p.value })),
        body, bodyType, formData,
        auth: brunoAuth(req.auth),
      }
    }),
})

// ─── Auto-detección y punto de entrada ───────────────────────────────────────

export const parseCollectionFile = (jsonStr: string): Collection => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = JSON.parse(jsonStr) as any

  // Postman v2.x
  if (data.info?.schema?.includes('getpostman.com') || (data.info && Array.isArray(data.item))) {
    if (!data.info || !Array.isArray(data.item))
      throw new Error('Archivo Postman inválido: faltan campos requeridos.')
    return fromPostman(data as PostmanCollection)
  }

  // Insomnia v4
  if (data._type === 'export' || data.__export_format === 4) {
    if (!Array.isArray(data.resources))
      throw new Error('Archivo Insomnia inválido: falta el array de recursos.')
    return fromInsomnia(data as InsomniaExport)
  }

  // Bruno v1
  if (data.version !== undefined && Array.isArray(data.items) && data.name) {
    return fromBruno(data as BrunoExport)
  }

  throw new Error('Formato no reconocido. Se soportan: Postman v2.x, Insomnia v4, Bruno v1.')
}

/** @deprecated Usa parseCollectionFile */
export const parsePostmanFile = parseCollectionFile

// ─── Export: Internal → Postman v2.1 ─────────────────────────────────────────

export const toPostman = (collection: Collection): PostmanCollection => ({
  info: {
    _postman_id: collection.id,
    name: collection.name,
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  item: collection.requests.map((req) => ({
    name: req.name,
    request: {
      method: req.method,
      header: fromKV(req.headers),
      url: buildPostmanUrl(req.url, req.queryParams),
      body: req.bodyType === 'formdata'
        ? { mode: 'formdata', formdata: fromKV(req.formData ?? []).map((kv) => ({ ...kv, type: 'text' })) }
        : req.bodyType === 'urlencoded'
        ? { mode: 'urlencoded', urlencoded: fromKV(req.formData ?? []) }
        : req.body.trim()
        ? { mode: 'raw', raw: req.body, options: { raw: { language: 'json' } } }
        : undefined,
      auth: authToPostman(req.auth),
    },
  })),
})

export const downloadCollection = (collection: Collection): void => {
  const json = JSON.stringify(toPostman(collection), null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${collection.name.replace(/\s+/g, '_')}.postman_collection.json`
  a.click()
  URL.revokeObjectURL(url)
}
