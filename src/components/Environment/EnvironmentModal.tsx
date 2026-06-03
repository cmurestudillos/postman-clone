import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Environment, EnvVariable } from '../../types/environment'

interface EnvironmentModalProps {
  environments: Environment[]
  onChange: (envs: Environment[]) => void
  onClose: () => void
}

export default function EnvironmentModal({ environments, onChange, onClose }: EnvironmentModalProps) {
  const [envs, setEnvs] = useState<Environment[]>(environments)
  const [selectedId, setSelectedId] = useState<string | null>(envs[0]?.id ?? null)
  const [editingEnvId, setEditingEnvId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  const selected = envs.find((e) => e.id === selectedId) ?? null

  const save = (updated: Environment[]) => {
    setEnvs(updated)
    onChange(updated)
  }

  // ── Environments ────────────────────────────────────────────────────────────

  const addEnv = () => {
    const env: Environment = { id: uuidv4(), name: 'Nuevo entorno', variables: [] }
    const updated = [...envs, env]
    save(updated)
    setSelectedId(env.id)
    setEditingEnvId(env.id)
    setEditingName(env.name)
  }

  const deleteEnv = (id: string) => {
    const updated = envs.filter((e) => e.id !== id)
    save(updated)
    setSelectedId(updated[0]?.id ?? null)
  }

  const startRename = (env: Environment) => {
    setEditingEnvId(env.id)
    setEditingName(env.name)
  }

  const commitRename = () => {
    if (!editingEnvId) return
    const name = editingName.trim() || 'Sin nombre'
    save(envs.map((e) => (e.id === editingEnvId ? { ...e, name } : e)))
    setEditingEnvId(null)
  }

  // ── Variables ───────────────────────────────────────────────────────────────

  const updateVars = (vars: EnvVariable[]) => {
    save(envs.map((e) => (e.id === selectedId ? { ...e, variables: vars } : e)))
  }

  const addVar = () => {
    if (!selected) return
    updateVars([...selected.variables, { id: uuidv4(), key: '', value: '' }])
  }

  const removeVar = (id: string) => {
    if (!selected) return
    updateVars(selected.variables.filter((v) => v.id !== id))
  }

  const updateVar = (id: string, field: 'key' | 'value', text: string) => {
    if (!selected) return
    updateVars(selected.variables.map((v) => (v.id === id ? { ...v, [field]: text } : v)))
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40'>
      <div className='bg-white rounded-xl shadow-xl w-[720px] h-[480px] flex flex-col'>

        {/* Header */}
        <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200'>
          <h2 className='text-lg font-semibold'>Entornos</h2>
          <button className='text-gray-400 hover:text-gray-700 text-xl leading-none' onClick={onClose}>✕</button>
        </div>

        <div className='flex flex-1 overflow-hidden'>

          {/* Panel izquierdo: lista de entornos */}
          <div className='w-52 border-r border-gray-200 flex flex-col bg-gray-50'>
            <div className='overflow-y-auto flex-1 p-2 flex flex-col gap-1'>
              {envs.map((env) => (
                <div
                  key={env.id}
                  onClick={() => setSelectedId(env.id)}
                  className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer group ${
                    selectedId === env.id ? 'bg-orange-100 text-orange-700' : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {editingEnvId === env.id ? (
                    <input
                      autoFocus
                      className='text-sm bg-transparent outline-none border-b border-orange-400 flex-1 min-w-0'
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onBlur={commitRename}
                      onKeyDown={(e) => e.key === 'Enter' && commitRename()}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span
                      className='text-sm truncate flex-1'
                      onDoubleClick={(e) => { e.stopPropagation(); startRename(env) }}
                    >
                      {env.name}
                    </span>
                  )}
                  <div className='flex gap-1 opacity-0 group-hover:opacity-100 ml-1'>
                    <button
                      title='Renombrar'
                      className='text-xs text-gray-400 hover:text-orange-600'
                      onClick={(e) => { e.stopPropagation(); startRename(env) }}
                    >✎</button>
                    <button
                      title='Eliminar'
                      className='text-xs text-gray-400 hover:text-red-600'
                      onClick={(e) => { e.stopPropagation(); deleteEnv(env.id) }}
                    >✕</button>
                  </div>
                </div>
              ))}
            </div>
            <div className='p-2 border-t border-gray-200'>
              <button
                className='w-full py-1.5 text-sm text-orange-600 border border-orange-400 rounded-md hover:bg-orange-50'
                onClick={addEnv}
              >
                + Nuevo entorno
              </button>
            </div>
          </div>

          {/* Panel derecho: variables */}
          <div className='flex-1 flex flex-col overflow-hidden'>
            {!selected ? (
              <div className='flex-1 flex items-center justify-center text-sm text-gray-400'>
                Selecciona o crea un entorno
              </div>
            ) : (
              <>
                <div className='flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50'>
                  <span className='text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/2'>Variable</span>
                  <span className='text-xs font-semibold text-gray-500 uppercase tracking-wide flex-1'>Valor</span>
                </div>
                <div className='overflow-y-auto flex-1 px-5 py-2'>
                  {selected.variables.map((v) => (
                    <div key={v.id} className='flex items-center gap-3 mb-2'>
                      <input
                        className='w-1/2 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-orange-500 font-mono'
                        placeholder='NOMBRE_VARIABLE'
                        value={v.key}
                        onChange={(e) => updateVar(v.id, 'key', e.target.value)}
                      />
                      <input
                        className='flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-orange-500'
                        placeholder='valor'
                        value={v.value}
                        onChange={(e) => updateVar(v.id, 'value', e.target.value)}
                      />
                      <button
                        className='text-gray-400 hover:text-red-500 text-sm px-1'
                        onClick={() => removeVar(v.id)}
                      >✕</button>
                    </div>
                  ))}
                  <button
                    className='mt-1 text-sm text-orange-600 hover:underline'
                    onClick={addVar}
                  >
                    + Añadir variable
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className='px-6 py-3 border-t border-gray-200 flex justify-end'>
          <button
            className='px-5 py-2 rounded-md text-white bg-orange-500 hover:bg-orange-600 text-sm font-medium'
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
