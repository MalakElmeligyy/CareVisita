import { useCallback, useEffect, useState } from 'react'

// Loads data when the component mounts (or when deps change) and exposes
// loading / error state plus a reload function. `deps` should be primitives.
// While reloading after an action, the previous data stays on screen.
export default function useAsync(loader, deps = []) {
  const depKey = JSON.stringify(deps)
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState({ depKey: null, version: -1, data: null, error: '' })

  useEffect(() => {
    let cancelled = false

    loader()
      .then((data) => {
        if (!cancelled) setResult({ depKey, version, data, error: '' })
      })
      .catch((error) => {
        if (!cancelled) setResult({ depKey, version, data: null, error: error.message })
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  const sameQuery = result.depKey === depKey
  return {
    data: sameQuery ? result.data : null,
    error: sameQuery ? result.error : '',
    loading: !sameQuery || result.version !== version,
    reload,
  }
}
