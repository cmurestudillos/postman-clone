import type { Text } from '@codemirror/state'
import type { BodyType } from '../../../types/body'
import type { KeyValuePair } from '../../../utils/helpers'
import JsonEditorPane from '../Json/JsonEditorPane'
import KeyValuePane from '../KeyValue/KeyValuePane'

const BODY_TYPES: { value: BodyType; label: string }[] = [
  { value: 'raw',        label: 'raw (JSON)'            },
  { value: 'formdata',   label: 'form-data'             },
  { value: 'urlencoded', label: 'x-www-form-urlencoded' },
]

interface BodyPaneProps {
  bodyType: BodyType
  setBodyType: (t: BodyType) => void
  rawBody: string
  setRawBody: (doc: Text) => void
  formData: KeyValuePair[]
  setFormData: React.Dispatch<React.SetStateAction<KeyValuePair[]>>
}

export default function BodyPane({ bodyType, setBodyType, rawBody, setRawBody, formData, setFormData }: BodyPaneProps) {
  return (
    <div>
      <div className='flex gap-1 mb-3'>
        {BODY_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setBodyType(t.value)}
            className={`px-3 py-1 text-xs rounded-md border transition-colors ${
              bodyType === t.value
                ? 'bg-orange-500 text-white border-orange-500'
                : 'text-gray-500 dark:text-slate-400 border-gray-300 dark:border-slate-600 hover:border-orange-400 hover:text-orange-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {bodyType === 'raw' && (
        <JsonEditorPane paneValue={rawBody} setPaneValue={setRawBody} />
      )}

      {(bodyType === 'formdata' || bodyType === 'urlencoded') && (
        <div>
          <p className='text-xs text-gray-400 dark:text-slate-500 mb-2'>
            {bodyType === 'formdata'
              ? 'Se enviará como multipart/form-data'
              : 'Se enviará como application/x-www-form-urlencoded'}
          </p>
          <KeyValuePane paneValue={formData} setPaneValue={setFormData} />
        </div>
      )}
    </div>
  )
}
