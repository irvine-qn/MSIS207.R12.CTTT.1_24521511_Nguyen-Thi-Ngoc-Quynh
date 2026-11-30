import { useEffect, useRef, useState } from 'react'

export default function ReelCard({ reel }) {
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) videoRef.current?.play().then(() => setPlaying(true)).catch(() => { setMuted(true); setPlaying(false) })
      else { videoRef.current?.pause(); setPlaying(false) }
    }, { threshold: 0.75 })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])
  return <article className="reel-card" ref={containerRef}>
    <video ref={videoRef} src={reel.videoUrl} poster={reel.posterUrl} muted={muted} loop playsInline aria-label={`${reel.player} gameplay reel`} />
    <div className="reel-overlay"><strong>{reel.player}</strong><span>{reel.fps} FPS · {reel.verticalRecoilDeg}° recoil</span><button type="button" aria-pressed={playing} aria-label="Toggle reel playback" onClick={() => { const video = videoRef.current; if (!video) return; if (video.paused) video.play().then(() => setPlaying(true)).catch(() => setMuted(true)); else { video.pause(); setPlaying(false) } }}>{playing ? 'Pause' : 'Play'}</button><button type="button" aria-pressed={muted} aria-label="Toggle reel sound" onClick={() => setMuted((value) => !value)}>{muted ? 'Unmute' : 'Mute'}</button></div>
  </article>
}
