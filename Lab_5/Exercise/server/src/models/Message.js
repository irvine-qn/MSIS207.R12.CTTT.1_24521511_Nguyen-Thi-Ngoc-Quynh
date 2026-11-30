import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  roomId: { type: String, required: true, trim: true, maxlength: 100 },
  senderUid: { type: String, required: true },
  senderName: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, required: true, enum: ['user', 'support'] },
  text: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true })

export const Message = mongoose.model('Message', messageSchema)
