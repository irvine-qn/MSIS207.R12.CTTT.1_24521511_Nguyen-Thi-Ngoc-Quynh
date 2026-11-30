import { Router } from 'express'
import { Message } from '../models/Message.js'
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js'

const router = Router()
router.post('/', verifyFirebaseToken, async (req, res) => {
  const { roomId, text } = req.body ?? {}
  if (typeof roomId !== 'string' || !roomId.trim() || roomId.length > 100 || typeof text !== 'string' || !text.trim() || text.length > 2000) {
    return res.status(400).json({ error: 'roomId and text are required and must be within limits' })
  }
  try {
    const message = await Message.create({ roomId: roomId.trim(), senderUid: req.user.uid, senderName: String(req.user.name ?? req.user.email ?? 'User').slice(0, 120), role: 'user', text: text.trim() })
    return res.status(201).json(message)
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ error: error.message })
    return res.status(500).json({ error: 'Could not save message' })
  }
})
export default router
