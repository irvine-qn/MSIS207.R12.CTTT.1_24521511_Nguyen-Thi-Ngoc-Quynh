import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import reelsRouter from './routes/reels.js'
import messagesRouter from './routes/messages.js'
import admin from 'firebase-admin'
import Pusher from 'pusher'
import { startMessageChangeStream } from './changeStream.js'

const { MONGODB_URI, PORT = 3001, CLIENT_ORIGIN = 'http://localhost:5173' } = process.env
if (!MONGODB_URI) throw new Error('MONGODB_URI is required')
const app = express()
app.use(cors({ origin: CLIENT_ORIGIN, methods: ['GET', 'POST', 'PATCH'] }))
app.use(express.json({ limit: '10kb' }))
app.use('/api/v2/reels', reelsRouter)
app.use('/api/v2/messages', messagesRouter)
app.get('/api/v2/reels', async (req, res, next) => {
  try {
    const reels = await (await import('./models/EvidenceReel.js')).EvidenceReel.find().sort({ createdAt: -1, _id: 1 }).lean()
    res.json(reels)
  } catch (error) { next(error) }
})
app.get('/api/v2/reels/:id/telemetry', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid reel id' })
    const { EvidenceReel } = await import('./models/EvidenceReel.js')
    const reel = await EvidenceReel.findById(req.params.id).select('fps verticalRecoilDeg createdAt').lean()
    if (!reel) return res.status(404).json({ error: 'Reel not found' })
    res.json({ _id: reel._id, fps: reel.fps, verticalRecoilDeg: reel.verticalRecoilDeg, createdAt: reel.createdAt })
  } catch (error) { next(error) }
})
app.use((error, req, res, next) => {
  const status = error.status ?? 500
  res.status(status).json({ error: error.type === 'entity.parse.failed' ? 'Invalid JSON body' : 'Internal server error' })
})

await mongoose.connect(MONGODB_URI)
let stopChangeStream = async () => {}
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON && process.env.PUSHER_APP_ID && process.env.PUSHER_KEY && process.env.PUSHER_SECRET && process.env.PUSHER_CLUSTER) {
  if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)) })
  const pusher = new Pusher({ appId: process.env.PUSHER_APP_ID, key: process.env.PUSHER_KEY, secret: process.env.PUSHER_SECRET, cluster: process.env.PUSHER_CLUSTER, useTLS: true })
  stopChangeStream = startMessageChangeStream(pusher)
} else console.warn('Chat authentication and broadcasting are disabled until Firebase and Pusher server credentials are configured')
const server = app.listen(PORT, () => console.log(`Lab 5 API listening on ${PORT}`))
async function shutdown() { await stopChangeStream(); await mongoose.disconnect(); server.close() }
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
