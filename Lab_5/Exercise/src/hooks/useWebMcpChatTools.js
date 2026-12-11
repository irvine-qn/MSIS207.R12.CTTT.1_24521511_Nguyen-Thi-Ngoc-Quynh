import { useEffect } from 'react'

export function useWebMcpChatTools(roomId) {
  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined
    const modelContext = navigator.modelContext
    modelContext.registerTool({
      name: 'sendSupportMessage',
      description: 'Send a support message to the selected room after user approval',
      parameters: { type: 'object', required: ['text'], properties: { text: { type: 'string', minLength: 1, maxLength: 2000 } } },
      readOnlyHint: false,
      execute: async ({ text }, client) => {
        if (typeof text !== 'string' || !text.trim() || text.length > 2000) throw new Error('Message must contain 1 to 2000 characters')
        const interaction = client?.requestUserInteraction ?? modelContext.requestUserInteraction
        if (typeof interaction !== 'function') throw new Error('User approval is not available')
        const approved = await interaction.call(client ?? modelContext, { message: `Send this support message?\n\n${text}` })
        if (!approved) throw new Error('Message cancelled: user did not approve')
        const { auth } = await import('../lib/firebase.js')
        if (!auth?.currentUser) throw new Error('Sign in is required to send a message')
        const token = await auth.currentUser.getIdToken()
        const response = await fetch(`${import.meta.env.VITE_API_URL ?? 'http://localhost:3001'}/api/v2/messages`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ roomId, text: text.trim() }),
        })
        if (!response.ok) throw new Error((await response.json()).error ?? 'Could not send message')
        return response.json()
      },
    })
    return () => modelContext.unregisterTool('sendSupportMessage')
  }, [roomId])
}
