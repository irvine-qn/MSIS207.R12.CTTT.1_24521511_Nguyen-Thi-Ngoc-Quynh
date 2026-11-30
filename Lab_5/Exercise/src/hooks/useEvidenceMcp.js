import { useEffect } from 'react'

export function useEvidenceMcp(evidence) {
  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined
    const modelContext = navigator.modelContext
    modelContext.registerTool({
      name: 'searchEvidenceClips',
      description: 'Query FPS telemetry and handcam clips by player',
      parameters: { type: 'object', properties: { player: { type: 'string' } } },
      readOnlyHint: true,
      execute: async ({ player = '' }) => evidence.filter((clip) => clip.player.toLowerCase().includes(player.toLowerCase())),
    })
    return () => modelContext.unregisterTool('searchEvidenceClips')
  }, [evidence])
}
