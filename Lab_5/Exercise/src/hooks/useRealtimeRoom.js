import { useEffect } from 'react'
import Pusher from 'pusher-js'
import { useAppDispatch } from '../context/AppProvider.jsx'

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch()
  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER
    if (!key || !cluster || !roomId) return undefined
    const pusher = new Pusher(key, { cluster })
    const channelName = `room-${roomId}`
    const channel = pusher.subscribe(channelName)
    const onMessage = (data) => dispatch({ type: 'APPEND_MESSAGE', payload: data })
    channel.bind('chat-message', onMessage)
    return () => { channel.unbind_all(); pusher.unsubscribe(channelName); pusher.disconnect() }
  }, [roomId, dispatch])
}
