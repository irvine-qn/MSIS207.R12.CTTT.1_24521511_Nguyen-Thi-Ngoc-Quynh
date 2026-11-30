import { getAuth } from 'firebase-admin/auth'

export async function verifyFirebaseToken(req, res, next) {
  const header = req.get('authorization') ?? ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  if (!match) return res.status(401).json({ error: 'Bearer token required' })
  try {
    req.user = await getAuth().verifyIdToken(match[1])
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token' })
  }
}
