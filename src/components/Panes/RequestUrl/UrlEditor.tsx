import type { ChangeEvent } from 'react'

const requestMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

interface UrlEditorProps {
  url: string
  setUrl: (url: string) => void
  reqMethod: string
  setReqMethod: (method: string) => void
  onInputSend: () => void
}

export default function UrlEditor({ url, setUrl, reqMethod, setReqMethod, onInputSend }: UrlEditorProps) {
  return (
    <form className='flex' onSubmit={(e) => { e.preventDefault(); onInputSend() }}>
      <select
        className='px-4 py-2 border rounded-md border-gray-300 dark:border-slate-600 hover:border-orange-500 focus:outline-none bg-gray-100 dark:bg-slate-700 dark:text-slate-200 text-sm'
        value={reqMethod}
        onChange={(e: ChangeEvent<HTMLSelectElement>) => setReqMethod(e.target.value)}
      >
        {requestMethods.map((method) => (
          <option key={method} value={method}>{method}</option>
        ))}
      </select>
      <input
        className='ml-3 w-full px-4 py-2 border rounded-md border-gray-300 dark:border-slate-600 hover:border-orange-500 focus:outline-orange-500 bg-white dark:bg-slate-800 dark:text-slate-100 text-sm'
        value={url}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setUrl(e.target.value)}
      />
      <button
        className='relative ml-3 px-6 py-2 rounded-md font-semibold text-white bg-orange-500 hover:bg-orange-600 group text-sm flex-shrink-0'
        type='submit'
        title='Enviar petición (Ctrl+Enter)'
      >
        Send
        <span className='absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 dark:text-slate-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none'>
          Ctrl+Enter
        </span>
      </button>
    </form>
  )
}
