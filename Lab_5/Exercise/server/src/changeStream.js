import { Message } from './models/Message.js'

export function startMessageChangeStream(pusher) {
  let stream
  let stopped = false
  let retryTimer
  const connect = () => {
    if (stopped) return
    stream = Message.watch([{ $match: { operationType: 'insert' } }], { fullDocument: 'updateLookup' })
    stream.on('change', async (change) => {
      const doc = change.fullDocument
      if (!doc) return
      try {
        await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
          _id: doc._id.toString(), text: doc.text, senderName: doc.senderName, createdAt: doc.createdAt,
        })
      } catch (error) { console.error('Message broadcast failed', error) }
    })
    stream.on('error', (error) => {
      console.error('Message change stream failed', error)
      void stream.close().catch(() => {})
      if (!stopped) retryTimer = setTimeout(connect, 3000)
    })
  }
  connect()
  return async () => { stopped = true; clearTimeout(retryTimer); await stream?.close() }
}
