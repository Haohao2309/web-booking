import { useEffect, useRef } from 'react'

/** Ref for a panel opened by a button elsewhere on the page: brings it into view once, on open. */
export function useReveal() {
  const ref = useRef(null)
  useEffect(() => { ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [])
  return ref
}
