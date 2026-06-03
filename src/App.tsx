import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { AxiosResponse } from 'axios'
import type { Collection, SavedRequest } from './types/collection'
import type { HistoryEntry } from './types/history'
import type { Environment } from './types/environment'
import { arrayMove } from '@dnd-kit/sortable'
import { addHistoryEntry } from './utils/historyStorage'
import {
  loadCollectionsDB, saveCollectionsDB,
  loadHistoryDB, saveHistoryDB,
  loadEnvironmentsDB, saveEnvironmentsDB,
  loadActiveEnvIdDB, saveActiveEnvIdDB,
  dbReady,
} from './utils/db'
import Layout from './components/Layout/Layout'
import TabBar from './components/Tabs/TabBar'
import CollectionSidebar from './components/Collections/CollectionSidebar'
import EnvironmentSelector from './components/Environment/EnvironmentSelector'
import EnvironmentModal from './components/Environment/EnvironmentModal'
import ConfirmModal from './components/UI/ConfirmModal'
import ThemeToggle from './components/UI/ThemeToggle'
import { useTheme } from './hooks/useTheme'
import Request from './components/Workspace/Request/RequestPanel'
import Response from './components/Workspace/Response/ResponsePanel'

// ─── Tipos de pestaña ─────────────────────────────────────────────────────────

interface TabState {
  id: string
  method: string
  url: string
  initialRequest: SavedRequest | null
  requestKey: number
  response: AxiosResponse | null
  loading: boolean
}

const DEFAULT_URL = 'https://jsonplaceholder.typicode.com/todos/1'

const createTab = (req?: SavedRequest | null): TabState => ({
  id:             uuidv4(),
  method:         req?.method ?? 'GET',
  url:            req?.url    ?? DEFAULT_URL,
  initialRequest: req ?? null,
  requestKey:     0,
  response:       null,
  loading:        false,
})

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const { theme, toggle: toggleTheme } = useTheme()
  const [tabs, setTabs]           = useState<TabState[]>([createTab()])
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0].id)
  const [ready, setReady]         = useState(false)

  const [collections, setCollections]   = useState<Collection[]>([])
  const [history, setHistory]           = useState<HistoryEntry[]>([])
  const [environments, setEnvironments] = useState<Environment[]>([])
  const [activeEnvId, setActiveEnvId]   = useState<string | null>(null)
  const [showEnvModal, setShowEnvModal] = useState(false)

  // Carga inicial desde IndexedDB (incluye migración automática desde localStorage)
  useEffect(() => {
    dbReady.then(async () => {
      const [cols, hist, envs, envId] = await Promise.all([
        loadCollectionsDB(),
        loadHistoryDB(),
        loadEnvironmentsDB(),
        loadActiveEnvIdDB(),
      ])
      setCollections(cols)
      setHistory(hist)
      setEnvironments(envs)
      setActiveEnvId(envId)
      setReady(true)
    })
  }, [])

  // Persistencia reactiva en IndexedDB
  useEffect(() => { if (ready) saveCollectionsDB(collections) },  [collections,  ready])
  useEffect(() => { if (ready) saveHistoryDB(history) },          [history,       ready])
  useEffect(() => { if (ready) saveEnvironmentsDB(environments) }, [environments, ready])
  useEffect(() => { if (ready) saveActiveEnvIdDB(activeEnvId) },  [activeEnvId,  ready])

  const activeEnvVariables = environments.find((e) => e.id === activeEnvId)?.variables ?? []

  // ── Gestión de pestañas ───────────────────────────────────────────────────

  const addTab = () => {
    const tab = createTab()
    setTabs((prev) => [...prev, tab])
    setActiveTabId(tab.id)
  }

  const closeTab = (id: string) => {
    setTabs((prev) => {
      if (prev.length === 1) return prev
      const idx  = prev.findIndex((t) => t.id === id)
      const next = prev.filter((t) => t.id !== id)
      if (id === activeTabId) {
        setActiveTabId(next[Math.min(idx, next.length - 1)].id)
      }
      return next
    })
  }

  const updateTabInfo = (id: string, method: string, url: string) =>
    setTabs((prev) => prev.map((t) => t.id === id ? { ...t, method, url } : t))

  const setTabResponse = (id: string, response: AxiosResponse | null) =>
    setTabs((prev) => prev.map((t) => t.id === id ? { ...t, response } : t))

  const setTabLoading = (id: string, loading: boolean) =>
    setTabs((prev) => prev.map((t) => t.id === id ? { ...t, loading } : t))

  const loadRequestIntoActiveTab = (req: SavedRequest) =>
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId
          ? { ...t, initialRequest: req, requestKey: t.requestKey + 1, method: req.method, url: req.url, response: null }
          : t
      )
    )

  // ── Colecciones ───────────────────────────────────────────────────────────

  const handleNewCollection = (name: string) =>
    setCollections((prev) => [...prev, { id: uuidv4(), name, requests: [] }])

  const handleImportCollection = (col: Collection) =>
    setCollections((prev) => {
      const exists = prev.find((c) => c.id === col.id)
      return exists ? prev.map((c) => (c.id === col.id ? col : c)) : [...prev, col]
    })

  const [deletingCollectionId, setDeletingCollectionId] = useState<string | null>(null)

  const handleDeleteCollection = (id: string) => setDeletingCollectionId(id)

  const handleRenameCollection = (id: string, newName: string) =>
    setCollections((prev) => prev.map((c) => (c.id === id ? { ...c, name: newName } : c)))

  const handleRenameRequest = (colId: string, reqId: string, newName: string) =>
    setCollections((prev) =>
      prev.map((c) =>
        c.id === colId
          ? { ...c, requests: c.requests.map((r) => (r.id === reqId ? { ...r, name: newName } : r)) }
          : c
      )
    )

  const handleDeleteRequest = (colId: string, reqId: string) =>
    setCollections((prev) =>
      prev.map((c) =>
        c.id === colId ? { ...c, requests: c.requests.filter((r) => r.id !== reqId) } : c
      )
    )

  const handleDuplicateRequest = (colId: string, req: SavedRequest) =>
    setCollections((prev) =>
      prev.map((c) => {
        if (c.id !== colId) return c
        const copy = { ...req, id: uuidv4(), name: `${req.name} (copia)` }
        const idx  = c.requests.findIndex((r) => r.id === req.id)
        const next = [...c.requests]
        next.splice(idx + 1, 0, copy)
        return { ...c, requests: next }
      })
    )

  const handleMoveRequest = (sourceColId: string, reqId: string, targetColId: string) =>
    setCollections((prev) => {
      const req = prev.find((c) => c.id === sourceColId)?.requests.find((r) => r.id === reqId)
      if (!req) return prev
      return prev.map((c) => {
        if (c.id === sourceColId) return { ...c, requests: c.requests.filter((r) => r.id !== reqId) }
        if (c.id === targetColId) return { ...c, requests: [...c.requests, { ...req, id: uuidv4() }] }
        return c
      })
    })

  const handleReorderRequests = (colId: string, activeId: string, overId: string) =>
    setCollections((prev) =>
      prev.map((c) => {
        if (c.id !== colId) return c
        const oldIdx = c.requests.findIndex((r) => r.id === activeId)
        const newIdx = c.requests.findIndex((r) => r.id === overId)
        return { ...c, requests: arrayMove(c.requests, oldIdx, newIdx) }
      })
    )

  const handleToggleFavorite = (colId: string, reqId: string) =>
    setCollections((prev) =>
      prev.map((c) =>
        c.id === colId
          ? { ...c, requests: c.requests.map((r) => r.id === reqId ? { ...r, isFavorite: !r.isFavorite } : r) }
          : c
      )
    )

  const handleUpdateDescription = (colId: string, reqId: string, description: string) =>
    setCollections((prev) =>
      prev.map((c) =>
        c.id === colId
          ? { ...c, requests: c.requests.map((r) => r.id === reqId ? { ...r, description: description || undefined } : r) }
          : c
      )
    )

  const handleSaveRequest = (_name: string, collectionName: string, request: SavedRequest) =>
    setCollections((prev) => {
      const existing = prev.find((c) => c.name === collectionName)
      if (existing) {
        return prev.map((c) =>
          c.name === collectionName ? { ...c, requests: [...c.requests, request] } : c
        )
      }
      return [...prev, { id: uuidv4(), name: collectionName, requests: [request] }]
    })

  // ── Historial ─────────────────────────────────────────────────────────────

  const handleRequestComplete = (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) =>
    setHistory((prev) =>
      addHistoryEntry(prev, { ...entry, id: uuidv4(), timestamp: Date.now() })
    )

  const handleClearHistory = () => setHistory([])

  // ── Cargar petición ───────────────────────────────────────────────────────

  const handleLoadFromHistory = (entry: HistoryEntry) =>
    loadRequestIntoActiveTab({
      id:          entry.id,
      name:        '',
      method:      entry.method,
      url:         entry.url,
      headers:     entry.headers,
      queryParams: entry.queryParams,
      body:        entry.body,
      bodyType:    entry.bodyType,
      formData:    entry.formData,
      auth:        entry.auth,
      timeoutSecs: entry.timeoutSecs,
    })

  return (
    <>
      {showEnvModal && (
        <EnvironmentModal
          environments={environments}
          onChange={setEnvironments}
          onClose={() => setShowEnvModal(false)}
        />
      )}

      {deletingCollectionId && (
        <ConfirmModal
          title='Eliminar colección'
          message={`¿Eliminar "${collections.find((c) => c.id === deletingCollectionId)?.name}" y todas sus peticiones? Esta acción no se puede deshacer.`}
          confirmLabel='Eliminar'
          danger
          onConfirm={() => {
            setCollections((prev) => prev.filter((c) => c.id !== deletingCollectionId))
            setDeletingCollectionId(null)
          }}
          onClose={() => setDeletingCollectionId(null)}
        />
      )}

      <Layout
        navbarRight={
          <div className='flex items-center gap-2'>
            <EnvironmentSelector
              environments={environments}
              activeEnvId={activeEnvId}
              onChange={setActiveEnvId}
              onEdit={() => setShowEnvModal(true)}
            />
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        }
        tabBar={
          <TabBar
            tabs={tabs}
            activeTabId={activeTabId}
            onTabChange={setActiveTabId}
            onNewTab={addTab}
            onCloseTab={closeTab}
          />
        }
        sidebar={
          <CollectionSidebar
            collections={collections}
            history={history}
            onLoadRequest={loadRequestIntoActiveTab}
            onLoadFromHistory={handleLoadFromHistory}
            onImportCollection={handleImportCollection}
            onNewCollection={handleNewCollection}
            onRenameCollection={handleRenameCollection}
            onDeleteCollection={handleDeleteCollection}
            onRenameRequest={handleRenameRequest}
            onDeleteRequest={handleDeleteRequest}
            onDuplicateRequest={handleDuplicateRequest}
            onMoveRequest={handleMoveRequest}
            onReorderRequests={handleReorderRequests}
            onUpdateDescription={handleUpdateDescription}
            onToggleFavorite={handleToggleFavorite}
            onClearHistory={handleClearHistory}
          />
        }
      >
        {tabs.map((tab) => (
          <div key={tab.id} className={tab.id !== activeTabId ? 'hidden' : ''}>
            <Request
              key={`${tab.id}-${tab.requestKey}`}
              initialRequest={tab.initialRequest}
              isActive={tab.id === activeTabId}
              setResponse={(r) => setTabResponse(tab.id, r)}
              setLoading={(l)  => setTabLoading(tab.id, l)}
              onInfoChange={(method, url) => updateTabInfo(tab.id, method, url)}
              collections={collections}
              activeEnvVariables={activeEnvVariables}
              onSaveRequest={handleSaveRequest}
              onRequestComplete={handleRequestComplete}
            />
            <Response response={tab.response} loading={tab.loading} />
          </div>
        ))}
      </Layout>
    </>
  )
}
