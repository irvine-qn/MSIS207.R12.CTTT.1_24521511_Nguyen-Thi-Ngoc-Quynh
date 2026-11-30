import ReelCard from './ReelCard.jsx'

const reels = [
  { _id: 'reel-1', player: 'Nova', fps: 60, verticalRecoilDeg: 2.4, videoUrl: '/media/reel-1.mp4' },
  { _id: 'reel-2', player: 'Vex', fps: 60, verticalRecoilDeg: 1.8, videoUrl: '/media/reel-2.mp4' },
]

export default function Reels() {
  return <section className="reels-section" aria-labelledby="reels-title"><header><p className="eyebrow">MATCH FEED</p><h2 id="reels-title">Player reels</h2></header><div className="reels-feed">{reels.map((reel) => <ReelCard key={reel._id} reel={reel} />)}</div></section>
}
