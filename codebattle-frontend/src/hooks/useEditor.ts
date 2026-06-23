import { useState, useCallback } from 'react'

interface EditorState {
  code: string
  language: string
  output: string
  isRunning: boolean
  error: string | null
}

export function useEditor(initialCode = '') {
  const [state, setState] = useState<EditorState>({
    code: initialCode,
    language: 'typescript',
    output: '',
    isRunning: false,
    error: null,
  })

  const updateCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, code }))
  }, [])

  const setLanguage = useCallback((language: string) => {
    setState((prev) => ({ ...prev, language }))
  }, [])

  const runCode = useCallback(async () => {
    setState((prev) => ({ ...prev, isRunning: true, error: null }))
    try {
      // API call to backend execution service would go here
      setState((prev) => ({
        ...prev,
        output: 'Code executed successfully',
        isRunning: false,
      }))
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unknown error',
        isRunning: false,
      }))
    }
  }, [])

  const resetCode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      code: initialCode,
      output: '',
      error: null,
    }))
  }, [initialCode])

  return {
    ...state,
    updateCode,
    setLanguage,
    runCode,
    resetCode,
  }
}
