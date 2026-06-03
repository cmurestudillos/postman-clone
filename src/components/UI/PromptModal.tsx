import { useState } from 'react'

interface PromptModalProps {
  title: string
  label?: string
  placeholder?: string
  defaultValue?: string
  confirmLabel?: string
  onConfirm: (value: string) => void
  onClose: () => void
}

export default function PromptModal({ title, label, placeholder = '', defaultValue = '', confirmLabel = 'Crear', onConfirm, onClose }: PromptModalProps) {
  const [value, setValue] = useState(defaultValue)

  const handleConfirm = () => {
    const trimmed = value.trim()
    if (trimmed) { onConfirm(trimmed); onClose() }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='bg-white dark:bg-slate-800 rounded-xl shadow-xl w-96 p-6'>
        <h2 className='text-lg font-semibold mb-4 text-gray-800 dark:text-slate-100'>{title}</h2>

        {label && <label className='block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1'>{label}</label>}
        <input
          autoFocus
          className='w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:outline-orange-500 text-sm mb-5 bg-white dark:bg-slate-700 dark:text-slate-100'
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); if (e.key === 'Escape') onClose() }}
        />

        <div className='flex justify-end gap-2'>
          <button className='px-4 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 text-sm' onClick={onClose}>
            Cancelar
          </button>
          <button
            className='px-4 py-2 rounded-md text-white bg-orange-500 hover:bg-orange-600 text-sm font-medium disabled:opacity-50'
            onClick={handleConfirm}
            disabled={!value.trim()}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
