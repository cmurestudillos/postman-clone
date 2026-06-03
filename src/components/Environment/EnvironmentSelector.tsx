import type { Environment } from '../../types/environment'

interface EnvironmentSelectorProps {
  environments: Environment[]
  activeEnvId: string | null
  onChange: (id: string | null) => void
  onEdit: () => void
}

export default function EnvironmentSelector({ environments, activeEnvId, onChange, onEdit }: EnvironmentSelectorProps) {
  return (
    <div className='flex items-center gap-2'>
      <select
        className='text-sm px-2 py-1 border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 dark:text-slate-200 focus:outline-orange-500 max-w-[160px]'
        value={activeEnvId ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
      >
        <option value=''>Sin entorno</option>
        {environments.map((env) => <option key={env.id} value={env.id}>{env.name}</option>)}
      </select>
      <button
        title='Gestionar entornos'
        className='text-sm px-2 py-1 rounded-md text-gray-500 dark:text-slate-400 border border-gray-300 dark:border-slate-600 hover:border-orange-400 hover:text-orange-600 dark:hover:text-orange-400'
        onClick={onEdit}
      >
        ⚙
      </button>
    </div>
  )
}
