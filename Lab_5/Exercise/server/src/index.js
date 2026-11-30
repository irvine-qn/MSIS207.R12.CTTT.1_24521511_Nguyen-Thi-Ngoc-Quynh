import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import reelsRouter from './routes/reels.js'

const { MONGODB_URI, PORT = 3001, CLIENT_ORIGIN = 'http://localhost:5173' } = process.env
if (!MONGODB_URI) throw new Error('MONGODB_URI is required')
const app = express()
app.use(cors({ origin: CLIENT_ORIGIN, methods: ['GET', 'PATCH'] }))
app.use(express.json({ limit: '10kb' }))
app.use('/api/v2/reels', reelsRouter)
app.use((error, req, res, next) => {
  const status = error.status ?? 500
  res.status(status).json({ error: error.type === 'entity.parse.failed' ? 'Invalid JSON body' : 'Internal server error' })
})

await mongoose.connect(MONGODB_URI)
app.listen(PORT, () => console.log(`Lab 5 API listening on ${PORT}`))
