import { useState } from 'react'
import type { Collection } from '../../types/collection'

interface SaveRequestModalProps {
  collections: Collection[]
  onSave: (requestName: string, collectionName: string, description: string) => void
  onClose: () => void
}

export default function SaveRequestModal({ collections, onSave, onClose }: SaveRequestModalProps) {
  const [requestName, setRequestName]             = useState('')
  const [collectionName, setCollectionName]       = useState(collections[0]?.name ?? '')
  const [newCollectionName, setNewCollectionName] = useState('')
  const [description, setDescription]             = useState('')
  const isNewCollection = collectionName === '__new__'

  const handleSave = () => {
    const name    = requestName.trim()
    const colName = isNewCollection ? newCollectionName.trim() : collectionName
    if (!name || !colName) return
    onSave(name, colName, description.trim())
    onClose()
  }

  const inputCls = 'w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-orange-500 text-sm bg-white dark:bg-slate-700 dark:text-slate-100'

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='bg-white dark:bg-slate-800 rounded-xl shadow-xl w-96 p-6'>
        <h2 className='text-lg font-semibold mb-4 text-gray-800 dark:text-slate-100'>Guardar petición</h2>

        <label className='block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1'>Nombre</label>
        <input
          autoFocus
          className={`${inputCls} mb-4`}
          placeholder='Ej: Obtener usuarios'
          value={requestName}
          onChange={(e) => setRequestName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
        />

        <label className='block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1'>Colección</label>
        <select
          className={`${inputCls} mb-3`}
          value={collectionName}
          onChange={(e) => setCollectionName(e.target.value)}
        >
          {collections.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          <option value='__new__'>+ Nueva colección…</option>
        </select>

        {isNewCollection && (
          <input
            className={`${inputCls} mb-3`}
            placeholder='Nombre de la nueva colección'
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          />
        )}

        <label className='block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1'>
          Descripción <span className='text-gray-400 dark:text-slate-500 font-normal'>(opcional)</span>
        </label>
        <textarea
          className={`${inputCls} mb-4 resize-none`}
          rows={2}
          placeholder='Notas sobre esta petición…'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className='flex justify-end gap-2'>
          <button className='px-4 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 text-sm' onClick={onClose}>Cancelar</button>
          <button
            className='px-4 py-2 rounded-md text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-sm font-medium'
            onClick={handleSave}
            disabled={!requestName.trim() || (!isNewCollection && !collectionName) || (isNewCollection && !newCollectionName.trim())}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
