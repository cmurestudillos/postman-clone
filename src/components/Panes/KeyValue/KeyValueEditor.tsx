import { useState, useEffect } from 'react'
import type { ChangeEvent } from 'react'
import type { KeyValuePair } from '../../../utils/helpers'

interface KeyValueEditorProps {
  keyPair: KeyValuePair
  setKeyPair: (keyPair: KeyValuePair) => void
  onKeyPairRemove: () => void
}

export default function KeyValueEditor({ keyPair, setKeyPair, onKeyPairRemove }: KeyValueEditorProps) {
  const [keyValue, setKeyValue] = useState<KeyValuePair>(keyPair)
  const [debouncedKeyValue, setDebouncedKeyValue] = useState<KeyValuePair>(keyValue)

  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedKeyValue(keyValue), 1000)
    return () => clearTimeout(timerId)
  }, [keyValue])

  useEffect(() => {
    setKeyPair(debouncedKeyValue)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyValue])

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    setKeyValue((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const inputCls = 'px-4 py-1.5 w-full border border-gray-300 dark:border-slate-600 rounded-md hover:border-orange-500 focus:outline-orange-500 bg-white dark:bg-slate-800 dark:text-slate-100 text-sm'

  return (
    <div className='flex mb-3'>
      <input className={inputCls} placeholder='Key'   name='keyItem'   onChange={handleOnChange} />
      <input className={`ml-3 ${inputCls}`} placeholder='Value' name='valueItem' onChange={handleOnChange} />
      <button
        className='ml-4 px-4 rounded-md text-red-500 border border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 text-sm'
        onClick={onKeyPairRemove}
      >
        Remove
      </button>
    </div>
  )
}
