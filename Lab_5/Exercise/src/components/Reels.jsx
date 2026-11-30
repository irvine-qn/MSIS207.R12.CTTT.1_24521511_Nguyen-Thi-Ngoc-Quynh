import ReelCard from './ReelCard.jsx'

function getYouTubeEmbedUrl(sourceUrl) {
  const videoId = new URL(sourceUrl).searchParams.get('v')
  if (!videoId) throw new Error('A YouTube reel requires a video id')
  return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&playsinline=1&mute=1&rel=0`
}

const reels = [
  { _id: 'youtube-HTw3FNzjj6A', sourceUrl: 'https://www.youtube.com/watch?v=HTw3FNzjj6A' },
  { _id: 'youtube-hdG28jrzjmU', sourceUrl: 'https://www.youtube.com/watch?v=hdG28jrzjmU&list=RDhdG28jrzjmU&start_radio=1' },
  { _id: 'youtube-jgM3DhII9AM', sourceUrl: 'https://www.youtube.com/watch?v=jgM3DhII9AM&list=RDjgM3DhII9AM&start_radio=1' },
  { _id: 'youtube-B83JwHW0Cak', sourceUrl: 'https://www.youtube.com/watch?v=B83JwHW0Cak' },
].map((reel, index) => ({ ...reel, label: `Video ${index + 1}`, embedUrl: getYouTubeEmbedUrl(reel.sourceUrl) }))

export default function Reels() {
  return <section className="reels-section" aria-labelledby="reels-title">
    <header>
      <p className="eyebrow">EXTERNAL VIDEO FEED</p>
      <h2 id="reels-title">YouTube reels</h2>
      <p>Scroll to browse the supplied YouTube videos.</p>
    </header>
    <div className="reels-feed">{reels.map((reel) => <ReelCard key={reel._id} reel={reel} />)}</div>
  </section>
}
