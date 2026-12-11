import { useEffect, useRef } from 'react'

const palettes = {
  mint: ['#0d3b4c', '#2d8f86', '#e6ba5c'],
  violet: ['#271a4c', '#7756d8', '#f09bc2'],
  coral: ['#54202f', '#d65868', '#f0bd75'],
}

export default function DemoClipVideo({ clip }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!context) return undefined

    const [startColor, endColor, accentColor] = palettes[clip.tone]
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frameId
    let active = false

    function draw(timestamp = 0) {
      const progress = reduceMotion ? 0 : (timestamp / 1000) % 1
      const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height)
      gradient.addColorStop(0, startColor)
      gradient.addColorStop(1, endColor)
      context.fillStyle = gradient
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.fillStyle = `${accentColor}cc`
      context.beginPath()
      context.arc(180 + progress * 280, 180, 84, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#ffffff'
      context.font = '700 23px system-ui'
      context.fillText('DEMO VIDEO', 32, 54)
      context.font = '600 31px system-ui'
      context.fillText(clip.label.toUpperCase(), 32, 295)
      context.font = '400 18px system-ui'
      context.fillText('Local animated preview', 32, 326)
      if (active && !reduceMotion) frameId = requestAnimationFrame(draw)
    }

    function start() {
      if (active) return
      active = true
      draw()
    }

    function stop() {
      active = false
      cancelAnimationFrame(frameId)
    }

    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop(), { threshold: 0.25 })
    draw()
    observer.observe(canvas)
    return () => { stop(); observer.disconnect() }
  }, [clip.label, clip.tone])

  return <canvas ref={canvasRef} className="clip-preview" width="640" height="360" role="img" aria-label={`${clip.label} temporary animated demo`} />
}
