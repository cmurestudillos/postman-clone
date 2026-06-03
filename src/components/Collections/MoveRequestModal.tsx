import { useState } from 'react'
import type { Collection } from '../../types/collection'

interface MoveRequestModalProps {
  requestName: string
  sourceCollectionName: string
  targetCollections: Collection[]
  onConfirm: (targetCollectionId: string) => void
  onClose: () => void
}

export default function MoveRequestModal({ requestName, sourceCollectionName, targetCollections, onConfirm, onClose }: MoveRequestModalProps) {
  const [selectedId, setSelectedId] = useState(targetCollections[0]?.id ?? '')
  const hasTargets = targetCollections.length > 0

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='bg-white dark:bg-slate-800 rounded-xl shadow-xl w-96 p-6'>
        <h2 className='text-lg font-semibold mb-1 text-gray-800 dark:text-slate-100'>Mover petición</h2>
        <p className='text-sm text-gray-500 dark:text-slate-400 mb-4'>
          <span className='font-medium text-gray-700 dark:text-slate-200'>&ldquo;{requestName}&rdquo;</span>
          {' '}desde{' '}
          <span className='font-medium text-gray-700 dark:text-slate-200'>{sourceCollectionName}</span>
        </p>

        {hasTargets ? (
          <>
            <label className='block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1'>Colección destino</label>
            <select
              autoFocus
              className='w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-orange-500 text-sm mb-5 bg-white dark:bg-slate-700 dark:text-slate-100'
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {targetCollections.map((col) => <option key={col.id} value={col.id}>{col.name}</option>)}
            </select>
            <div className='flex justify-end gap-2'>
              <button className='px-4 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 text-sm' onClick={onClose}>Cancelar</button>
              <button
                className='px-4 py-2 rounded-md text-white bg-orange-500 hover:bg-orange-600 text-sm font-medium'
                onClick={() => { onConfirm(selectedId); onClose() }}
              >
                Mover
              </button>
            </div>
          </>
        ) : (
          <>
            <p className='text-sm text-gray-400 dark:text-slate-500 mb-5'>No hay otras colecciones disponibles. Crea una nueva colección primero.</p>
            <div className='flex justify-end'>
              <button className='px-4 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 text-sm' onClick={onClose}>Cerrar</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
