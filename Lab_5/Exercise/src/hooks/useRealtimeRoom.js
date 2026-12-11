import { useEffect } from 'react'
import { useAppDispatch } from '../context/AppProvider.jsx'

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch()
  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER
    if (!key || !cluster || !roomId) return undefined
    let pusher
    let channel
    let disposed = false
    const channelName = `room-${roomId}`
    const onMessage = (data) => dispatch({ type: 'APPEND_MESSAGE', payload: data })
    async function connect() {
      const { default: Pusher } = await import('pusher-js')
      if (disposed) return
      pusher = new Pusher(key, { cluster })
      channel = pusher.subscribe(channelName)
      channel.bind('chat-message', onMessage)
    }
    void connect()
    return () => { disposed = true; channel?.unbind_all(); pusher?.unsubscribe(channelName); pusher?.disconnect() }
  }, [roomId, dispatch])
}
