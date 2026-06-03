interface ConfirmModalProps {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmModal({ title, message, confirmLabel = 'Confirmar', danger = false, onConfirm, onClose }: ConfirmModalProps) {
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
      <div className='bg-white dark:bg-slate-800 rounded-xl shadow-xl w-96 p-6'>
        <h2 className='text-lg font-semibold mb-2 text-gray-800 dark:text-slate-100'>{title}</h2>
        <p className='text-sm text-gray-600 dark:text-slate-300 mb-6'>{message}</p>
        <div className='flex justify-end gap-2'>
          <button
            autoFocus
            className='px-4 py-2 rounded-md text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 text-sm'
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className={`px-4 py-2 rounded-md text-white text-sm font-medium ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
