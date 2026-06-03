interface ThemeToggleProps {
  theme: 'light' | 'dark'
  onToggle: () => void
}

export default function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <button
      onClick={onToggle}
      title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className='px-2 py-1 rounded-md text-gray-500 border border-gray-300 hover:border-orange-400 hover:text-orange-600 dark:text-slate-400 dark:border-slate-600 dark:hover:border-orange-400 dark:hover:text-orange-400 transition-colors text-base leading-none'
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
