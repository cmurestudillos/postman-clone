import { v4 as uuidv4 } from 'uuid'
import KeyValueEditor from './KeyValueEditor'
import type { KeyValuePair } from '../../../utils/helpers'

interface KeyValuePaneProps {
  paneValue: KeyValuePair[]
  setPaneValue: React.Dispatch<React.SetStateAction<KeyValuePair[]>>
}

export default function KeyValuePane({ paneValue, setPaneValue }: KeyValuePaneProps) {
  const onKeyPairAdd = () =>
    setPaneValue((prev) => [...prev, { id: uuidv4(), keyItem: '', valueItem: '' }])

  const onKeyPairRemove = (keyPair: KeyValuePair) =>
    setPaneValue((prev) => prev.filter((x) => x.id !== keyPair.id))

  const onKeyPairUpdate = (keyPair: KeyValuePair) =>
    setPaneValue((prev) => {
      const index = prev.findIndex((el) => el.id === keyPair.id)
      const next  = [...prev]
      next[index] = { ...next[index], keyItem: keyPair.keyItem, valueItem: keyPair.valueItem }
      return next
    })

  return (
    <div>
      {paneValue.map((keyPair) => (
        <KeyValueEditor
          key={keyPair.id}
          keyPair={keyPair}
          setKeyPair={onKeyPairUpdate}
          onKeyPairRemove={() => onKeyPairRemove(keyPair)}
        />
      ))}
      <button
        className='px-6 py-1 rounded-md text-orange-600 border border-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/20 text-sm'
        onClick={onKeyPairAdd}
      >
        Add
      </button>
    </div>
  )
}
