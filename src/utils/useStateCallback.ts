import { useState, useCallback, useRef, useEffect } from 'react'

type SetStateCallback<T> = (state: T, cb: (state: T) => void) => void

export default function useStateCallback<T>(initialState: T): [T, SetStateCallback<T>] {
  const [state, setState] = useState<T>(initialState)
  const cbRef = useRef<((state: T) => void) | null>(null)

  const setStateCallback = useCallback<SetStateCallback<T>>((state, cb) => {
    cbRef.current = cb
    setState(state)
  }, [])

  useEffect(() => {
    if (cbRef.current) {
      cbRef.current(state)
      cbRef.current = null
    }
  }, [state])

  return [state, setStateCallback]
}
