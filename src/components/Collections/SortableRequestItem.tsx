import type { KeyboardEvent } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { SavedRequest } from '../../types/collection'

const METHOD_COLORS: Record<string, string> = {
  GET:    'text-green-700 bg-green-100',
  POST:   'text-amber-700 bg-amber-100',
  PUT:    'text-blue-700  bg-blue-100',
  PATCH:  'text-purple-700 bg-purple-100',
  DELETE: 'text-red-700   bg-red-100',
}

interface SortableRequestItemProps {
  req: SavedRequest
  colId: string
  isEditing: boolean
  editingName: string
  onLoad: (req: SavedRequest) => void
  onStartEdit: (e: React.MouseEvent, colId: string, req: SavedRequest) => void
  onCommitEdit: () => void
  onNameChange: (name: string) => void
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void
  onDuplicate: (colId: string, req: SavedRequest) => void
  onMove: (colId: string, req: SavedRequest) => void
  onEditDescription: (colId: string, req: SavedRequest) => void
  onToggleFavorite: (colId: string, reqId: string) => void
  onDelete: (colId: string, reqId: string) => void
}

export default function SortableRequestItem({
  req, colId, isEditing, editingName,
  onLoad, onStartEdit, onCommitEdit, onNameChange, onKeyDown,
  onDuplicate, onMove, onEditDescription, onToggleFavorite, onDelete,
}: SortableRequestItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: req.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex:  isDragging ? 50 : undefined,
  }

  const stopAndCall = (e: React.MouseEvent, fn: () => void) => { e.stopPropagation(); fn() }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between px-2 py-1.5 cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-900/10 group
        ${isDragging ? 'bg-orange-50 dark:bg-orange-900/10 shadow-md rounded' : ''}`}
      onClick={() => { if (!isEditing) onLoad(req) }}
    >
      <button
        {...attributes} {...listeners}
        className='opacity-0 group-hover:opacity-100 flex-shrink-0 px-1 text-gray-300 dark:text-slate-600 hover:text-gray-500 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing'
        onClick={(e) => e.stopPropagation()}
        title='Arrastrar para reordenar'
        tabIndex={-1}
      >⠿</button>

      <div className='flex items-center gap-2 min-w-0 flex-1 ml-1'>
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${METHOD_COLORS[req.method] ?? 'text-gray-600 bg-gray-100'}`}>
          {req.method}
        </span>

        {isEditing ? (
          <input
            autoFocus
            className='text-xs bg-white dark:bg-slate-700 dark:text-slate-100 border border-orange-400 rounded px-1.5 py-0.5 outline-none flex-1 min-w-0'
            value={editingName}
            onChange={(e) => onNameChange(e.target.value)}
            onBlur={onCommitEdit}
            onKeyDown={onKeyDown}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span
            className='text-xs text-gray-700 dark:text-slate-300 truncate'
            onDoubleClick={(e) => onStartEdit(e, colId, req)}
            title={req.description ? `${req.name}\n\n${req.description}` : 'Doble clic para renombrar'}
          >
            {req.name}
          </span>
        )}

        {/* Indicador de descripción */}
        {!isEditing && req.description && (
          <span
            className='flex-shrink-0 text-[10px] text-blue-400 dark:text-blue-500 cursor-pointer'
            title={req.description}
            onClick={(e) => stopAndCall(e, () => onEditDescription(colId, req))}
          >ℹ</span>
        )}
      </div>

      {!isEditing && (
        <div className='flex gap-0.5 opacity-0 group-hover:opacity-100 flex-shrink-0 ml-1'>
          <button
            title={req.isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            className={`text-xs px-1 py-0.5 rounded transition-colors ${req.isFavorite ? 'text-amber-400' : 'text-gray-300 dark:text-slate-600 hover:text-amber-400'}`}
            onClick={(e) => stopAndCall(e, () => onToggleFavorite(colId, req.id))}
          >★</button>
          <button title='Renombrar'         className='text-xs px-1 py-0.5 rounded text-gray-400 hover:text-orange-600  hover:bg-orange-50  dark:hover:bg-orange-900/20' onClick={(e) => onStartEdit(e, colId, req)}>✎</button>
          <button title='Descripción'       className='text-xs px-1 py-0.5 rounded text-gray-400 hover:text-blue-600   hover:bg-blue-50   dark:hover:bg-blue-900/20'   onClick={(e) => stopAndCall(e, () => onEditDescription(colId, req))}>📝</button>
          <button title='Duplicar'          className='text-xs px-1 py-0.5 rounded text-gray-400 hover:text-blue-600   hover:bg-blue-50   dark:hover:bg-blue-900/20'   onClick={(e) => stopAndCall(e, () => onDuplicate(colId, req))}>⧉</button>
          <button title='Mover a colección' className='text-xs px-1 py-0.5 rounded text-gray-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20' onClick={(e) => stopAndCall(e, () => onMove(colId, req))}>→</button>
          <button title='Eliminar'          className='text-xs px-1 py-0.5 rounded text-gray-400 hover:text-red-500    hover:bg-red-50    dark:hover:bg-red-900/20'    onClick={(e) => stopAndCall(e, () => onDelete(colId, req.id))}>✕</button>
        </div>
      )}
    </div>
  )
}
