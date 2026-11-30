import { Router } from 'express'
import mongoose from 'mongoose'
import { EvidenceReel } from '../models/EvidenceReel.js'

const router = Router()

router.patch('/:id/endorse', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid reel id' })
  try {
    const reel = await EvidenceReel.findByIdAndUpdate(req.params.id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })
    if (!reel) return res.status(404).json({ error: 'Reel not found' })
    return res.json(reel)
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) return res.status(400).json({ error: error.message })
    return res.status(500).json({ error: 'Could not endorse reel' })
  }
})

export default router
