import { useMemo } from 'react'
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx'
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js'
import DemoClipVideo from './DemoClipVideo.jsx'

const clips = [
  { _id: 'demo-clip-1', label: 'Demo clip 01', tag: 'review', tone: 'mint' },
  { _id: 'demo-clip-2', label: 'Demo clip 02', tag: 'review', tone: 'violet' },
  { _id: 'demo-clip-3', label: 'Demo clip 03', tag: 'practice', tone: 'coral' },
  { _id: 'demo-clip-4', label: 'Demo clip 04', tag: 'practice', tone: 'mint' },
  { _id: 'demo-clip-5', label: 'Demo clip 05', tag: 'analysis', tone: 'violet' },
  { _id: 'demo-clip-6', label: 'Demo clip 06', tag: 'analysis', tone: 'coral' },
]

export default function EvidenceGrid() {
  const { theme, filterTag, currentPage, pageSize } = useAppState()
  const dispatch = useAppDispatch()
  const filtered = useMemo(() => filterTag === 'all' ? clips : clips.filter((clip) => clip.tag === filterTag), [filterTag])
  const totalPages = Math.ceil(filtered.length / pageSize) || 1
  const startIdx = (currentPage - 1) * pageSize
  const visibleItems = filtered.slice(startIdx, startIdx + pageSize)
  const tags = ['all', ...new Set(clips.map((clip) => clip.tag))]
  useEvidenceMcp(clips)

  return <section className="evidence-page" data-theme={theme} aria-labelledby="evidence-title">
    <header className="page-header">
      <div><p className="eyebrow">S3T · MATCH REVIEW</p><h1 id="evidence-title">Evidence clips</h1><p>Temporary local video previews for interface review.</p></div>
      <button className="theme-toggle" type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>Switch theme</button>
    </header>
    <section aria-label="Evidence filters" className="filters">{tags.map((tag) => <button type="button" key={tag} aria-pressed={filterTag === tag} onClick={() => dispatch({ type: 'SET_FILTER', payload: tag })}>{tag}</button>)}</section>
    <section className="evidence-grid" aria-label="Evidence clips">{visibleItems.map((clip) => <article className="clip-card" key={clip._id}><div className="clip-visual"><DemoClipVideo clip={clip} /><span>{clip.tag}</span><strong>Demo</strong></div><div className="clip-content"><p className="eyebrow">TEMPORARY LOCAL MEDIA</p><h2>{clip.label}</h2><p>Animated placeholder for testing the evidence interface.</p></div></article>)}</section>
    <nav className="pagination" aria-label="Evidence pages"><button type="button" disabled={currentPage <= 1} onClick={() => dispatch({ type: 'SET_PAGE', payload: currentPage - 1 })}>Previous</button><span>Page {Math.min(currentPage, totalPages)} of {totalPages}</span><button type="button" disabled={currentPage >= totalPages} onClick={() => dispatch({ type: 'SET_PAGE', payload: currentPage + 1 })}>Next</button></nav>
  </section>
}
