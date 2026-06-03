const METHOD_COLORS: Record<string, string> = {
  GET:    'text-green-700 bg-green-100',
  POST:   'text-amber-700 bg-amber-100',
  PUT:    'text-blue-700  bg-blue-100',
  PATCH:  'text-purple-700 bg-purple-100',
  DELETE: 'text-red-700   bg-red-100',
}

const shortUrl = (url: string): string => {
  try {
    const u = new URL(url)
    const path = u.pathname === '/' ? '' : u.pathname
    return (u.hostname + path).slice(0, 26)
  } catch {
    return url.replace(/^https?:\/\//, '').slice(0, 26)
  }
}

export interface TabInfo {
  id: string
  method: string
  url: string
  loading: boolean
}

interface TabBarProps {
  tabs: TabInfo[]
  activeTabId: string
  onTabChange: (id: string) => void
  onNewTab: () => void
  onCloseTab: (id: string) => void
}

export default function TabBar({ tabs, activeTabId, onTabChange, onNewTab, onCloseTab }: TabBarProps) {
  return (
    <div className='flex items-end gap-0.5 bg-gray-100 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 overflow-x-auto flex-shrink-0'>
      <button
        onClick={onNewTab}
        title='Nueva pestaña'
        className='flex-shrink-0 px-3 py-2 text-xl leading-none text-gray-400 dark:text-slate-500 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-white dark:hover:bg-slate-700 rounded-t transition-colors'
      >
        +
      </button>

      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId
        const label    = shortUrl(tab.url) || 'Nueva petición'

        return (
          <div
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-1.5 px-3 py-2 cursor-pointer flex-shrink-0 max-w-[220px]
              border-t-2 rounded-t group transition-colors
              ${isActive
                ? 'bg-white dark:bg-slate-900 border-orange-500 text-gray-800 dark:text-slate-100 shadow-sm'
                : 'bg-gray-100 dark:bg-slate-800 border-transparent text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-gray-700 dark:hover:text-slate-200'
              }
            `}
          >
            {tab.loading ? (
              <span className='w-3 h-3 rounded-full border-2 border-orange-400 border-t-transparent animate-spin flex-shrink-0' />
            ) : (
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${METHOD_COLORS[tab.method] ?? 'text-gray-600 bg-gray-200'}`}>
                {tab.method}
              </span>
            )}
            <span className='text-xs truncate min-w-0'>{label}</span>
            <button
              title='Cerrar pestaña'
              onClick={(e) => { e.stopPropagation(); onCloseTab(tab.id) }}
              className={`
                ml-auto flex-shrink-0 text-xs w-4 h-4 flex items-center justify-center rounded
                hover:bg-red-100 dark:hover:bg-red-900/40 hover:text-red-600 dark:hover:text-red-400 transition-colors
                ${tabs.length === 1 ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover:opacity-100'}
              `}
            >×</button>
          </div>
        )
      })}
    </div>
  )
}
