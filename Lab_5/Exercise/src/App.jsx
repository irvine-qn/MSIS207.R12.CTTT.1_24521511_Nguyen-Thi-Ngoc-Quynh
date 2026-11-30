import EvidenceGrid from './components/EvidenceGrid.jsx'
import Reels from './components/Reels.jsx'
import { useAppState } from './context/AppProvider.jsx'
import { useRealtimeRoom } from './hooks/useRealtimeRoom.js'
import { useWebMcpChatTools } from './hooks/useWebMcpChatTools.js'

function AppContent() {
  const { activeRoom } = useAppState()
  useRealtimeRoom(activeRoom)
  useWebMcpChatTools(activeRoom)
  return <><EvidenceGrid /><Reels /></>
}

export default function App() { return <AppContent /> }
