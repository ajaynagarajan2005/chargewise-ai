import { useEffect, useRef, useState } from 'react'

export function useWebSocket(url) {
  const [data, setData]       = useState(null)
  const [connected, setConnected] = useState(false)
  const ws = useRef(null)
  const retry = useRef(null)

  useEffect(() => {
    function connect() {
      try {
        ws.current = new WebSocket(url)
        ws.current.onopen    = () => setConnected(true)
        ws.current.onmessage = (e) => setData(JSON.parse(e.data))
        ws.current.onclose   = () => {
          setConnected(false)
          retry.current = setTimeout(connect, 3000)
        }
        ws.current.onerror = () => ws.current.close()
      } catch { /* backend not running — use mock data */ }
    }
    connect()
    return () => {
      clearTimeout(retry.current)
      ws.current?.close()
    }
  }, [url])

  return { data, connected }
}
