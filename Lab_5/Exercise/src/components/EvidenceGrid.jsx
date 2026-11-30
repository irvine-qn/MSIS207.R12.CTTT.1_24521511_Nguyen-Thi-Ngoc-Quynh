import { useAppDispatch, useAppState } from '../context/AppProvider.jsx'
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js'
import { useMemo } from 'react'

const clips = [
  { _id: 'clip-1', player: 'Nova', tag: 'aim', title: 'Crosshair placement', fps: 60, endorsements: 12 },
  { _id: 'clip-2', player: 'Vex', tag: 'movement', title: 'Clean site retake', fps: 60, endorsements: 8 },
  { _id: 'clip-3', player: 'Mira', tag: 'aim', title: 'Long-range transfer', fps: 144, endorsements: 21 },
  { _id: 'clip-4', player: 'Kite', tag: 'utility', title: 'Perfect smoke timing', fps: 60, endorsements: 5 },
  { _id: 'clip-5', player: 'Echo', tag: 'movement', title: 'Fast rotation route', fps: 120, endorsements: 16 },
  { _id: 'clip-6', player: 'Lynx', tag: 'utility', title: 'Defensive lineup', fps: 60, endorsements: 3 },
  { _id: 'clip-7', player: 'Orion', tag: 'aim', title: 'Entry duel review', fps: 144, endorsements: 19 },
]

export default function EvidenceGrid() {
  const { theme, filterTag, currentPage, pageSize } = useAppState()
  const dispatch = useAppDispatch()
  const filtered = useMemo(() => filterTag === 'all' ? clips : clips.filter((clip) => clip.tag === filterTag), [filterTag])
  const totalPages = Math.ceil(filtered.length / pageSize) || 1
  const startIdx = (currentPage - 1) * pageSize
  const visibleItems = filtered.slice(startIdx, startIdx + pageSize)
  useEvidenceMcp(clips)
  const tags = ['all', ...new Set(clips.map((clip) => clip.tag))]
  return <main className="evidence-page" data-theme={theme}>
    <header className="page-header"><div><p className="eyebrow">S3T · MATCH REVIEW</p><h1>Evidence clips</h1><p>Review player telemetry and match moments.</p></div><button className="theme-toggle" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>Switch theme</button></header>
    <section aria-label="Evidence filters" className="filters">{tags.map((tag) => <button key={tag} aria-pressed={filterTag === tag} onClick={() => dispatch({ type: 'SET_FILTER', payload: tag })}>{tag}</button>)}</section>
    <section className="evidence-grid" aria-label="Evidence clips">{visibleItems.map((clip) => <article className="clip-card" key={clip._id}><div className="clip-visual"><span>{clip.tag}</span><strong>{clip.fps} FPS</strong></div><div className="clip-content"><p className="eyebrow">PLAYER · {clip.player}</p><h2>{clip.title}</h2><p>{clip.endorsements} endorsements</p></div></article>)}</section>
    <nav className="pagination" aria-label="Evidence pages"><button disabled={currentPage <= 1} onClick={() => dispatch({ type: 'SET_PAGE', payload: currentPage - 1 })}>Previous</button><span>Page {Math.min(currentPage, totalPages)} of {totalPages}</span><button disabled={currentPage >= totalPages} onClick={() => dispatch({ type: 'SET_PAGE', payload: currentPage + 1 })}>Next</button></nav>
  </main>
}
