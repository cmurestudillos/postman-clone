import { useRef, useEffect } from 'react'
import { EditorView, keymap } from '@codemirror/view'
import { EditorState, type Text } from '@codemirror/state'
import { basicSetup } from 'codemirror'
import { indentWithTab } from '@codemirror/commands'
import { json } from '@codemirror/lang-json'
import { xml } from '@codemirror/lang-xml'

const buildExtensions = (language: 'json' | 'xml') => [
  basicSetup,
  keymap.of([indentWithTab]),
  language === 'xml' ? xml() : json(),
  EditorState.tabSize.of(2),
]

interface JsonEditorPaneProps {
  paneValue: string | Text
  setPaneValue: (doc: Text) => void
  isEditable?: boolean
  language?: 'json' | 'xml'
}

export default function JsonEditorPane({
  paneValue,
  setPaneValue,
  isEditable = true,
  language = 'json',
}: JsonEditorPaneProps) {
  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!editorRef.current) return

    const state = EditorState.create({
      doc: paneValue,
      extensions: [
        ...buildExtensions(language),
        EditorView.updateListener.of((view) => {
          if (view.docChanged) setPaneValue(view.state.doc)
        }),
        EditorView.editable.of(isEditable),
      ],
    })

    const view = new EditorView({ state, parent: editorRef.current })
    return () => { view.destroy() }
    // paneValue: requerido para el editor de respuesta (read-only) que necesita reflejar nuevos datos.
    // En el editor de body, el prop está hardcodeado → no se recrea al escribir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paneValue, isEditable, language])

  return <div ref={editorRef} />
}
