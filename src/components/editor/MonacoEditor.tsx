import React from 'react'

interface EditorProps {
  code: string
  onChange: (code: string) => void
  language?: string
  readOnly?: boolean
}

export function MonacoEditor({
  code,
  onChange,
  language = 'typescript',
  readOnly = false,
}: EditorProps) {
  // Monaco Editor wrapper will be implemented here
  return (
    <div className="bg-dark-800 rounded border border-dark-700 p-4 font-mono text-sm">
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className="w-full h-full bg-dark-800 text-dark-50 focus:outline-none"
        spellCheck="false"
      />
    </div>
  )
}

export function EditorTabs() {
  return (
    <div className="flex border-b border-dark-700">
      <button className="px-4 py-2 border-b-2 border-primary-500 font-semibold">
        Editor
      </button>
      <button className="px-4 py-2 text-dark-400 hover:text-dark-200">
        Output
      </button>
    </div>
  )
}
