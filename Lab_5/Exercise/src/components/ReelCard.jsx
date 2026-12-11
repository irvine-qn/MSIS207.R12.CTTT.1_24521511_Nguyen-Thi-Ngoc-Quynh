import { useEffect, useRef, useState } from 'react'

function sendYouTubeCommand(frame, func) {
  frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), 'https://www.youtube.com')
}

export default function ReelCard({ reel }) {
  const containerRef = useRef(null)
  const frameRef = useRef(null)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        sendYouTubeCommand(frameRef.current, 'playVideo')
        setPlaying(true)
      } else {
        sendYouTubeCommand(frameRef.current, 'pauseVideo')
        setPlaying(false)
      }
    }, { threshold: 0.75 })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  function togglePlayback() {
    const nextPlaying = !playing
    sendYouTubeCommand(frameRef.current, nextPlaying ? 'playVideo' : 'pauseVideo')
    setPlaying(nextPlaying)
  }

  function toggleSound() {
    const nextMuted = !muted
    sendYouTubeCommand(frameRef.current, nextMuted ? 'mute' : 'unMute')
    setMuted(nextMuted)
  }

  return <article className="reel-card" ref={containerRef}>
    <iframe ref={frameRef} src={reel.embedUrl} title={reel.label} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
    <div className="reel-overlay"><div><strong>{reel.label}</strong><span>YouTube source</span></div><button type="button" aria-pressed={playing} aria-label="Toggle reel playback" onClick={togglePlayback}>{playing ? 'Pause' : 'Play'}</button><button type="button" aria-pressed={muted} aria-label="Toggle reel sound" onClick={toggleSound}>{muted ? 'Unmute' : 'Mute'}</button><a href={reel.sourceUrl} target="_blank" rel="noreferrer">Open on YouTube</a></div>
  </article>
}
