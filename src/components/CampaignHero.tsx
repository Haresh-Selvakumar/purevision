import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, Pause, Play } from 'lucide-react';
import { EYEWEAR_CATALOG } from '../data/catalog';
import type { EyewearFrame, FrameColorway } from '../types/eyewear';

// Campaign footage is editorial. Keep the product colours tied to catalogue data.
const looks = [
  { frameId: 'veranda-solstice', film: 'portrait' },
  { frameId: 'solis-aviator-rx', film: 'studio' },
];
const panels = ['Frame', 'Fit', 'Finish'] as const;

export function CampaignHero({ onTry }: { onTry: (frame: EyewearFrame, finish: FrameColorway) => void }) {
  const [index, setIndex] = useState(0);
  const [finishIndex, setFinishIndex] = useState(0);
  const [panel, setPanel] = useState<typeof panels[number]>('Frame');
  const [wantsPlay, setWantsPlay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const look = looks[index];
  const frame = EYEWEAR_CATALOG.find(item => item.id === look.frameId)!;
  const finish = frame.colorways[finishIndex];
  const poster = '/films/' + look.film + '.webp';

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setWantsPlay(!media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    let current = true;
    if (wantsPlay) node.play().catch(() => { if (current) setWantsPlay(false); });
    else node.pause();
    return () => { current = false; };
  }, [look, wantsPlay]);

  return (
    <section className="film-hero" aria-label="Featured eyewear">
      <img className="film-media" src={poster} alt="" fetchPriority="high" />
      {!failed && <video key={look.film} ref={video} className="film-media" muted loop playsInline
        aria-hidden="true" poster={poster} preload={wantsPlay ? 'metadata' : 'none'}
        src={'/films/' + look.film + '.mp4'} onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />}
      <div className="film-top">
        <span>The eyewear edit</span>
        {!failed && <button type="button" onClick={() => setWantsPlay(!playing)} aria-label={playing ? 'Pause film' : 'Play film'}>
          {playing ? <Pause size={14} /> : <Play size={14} />} Film
        </button>}
      </div>
      <h1 className="film-wordmark">Daynera</h1>
      <div className="film-console">
        <div className="film-look">
          <span className="film-label">Featured frame · 0{index + 1} / 02</span>
          <h2>{frame.name}</h2>
          <button className="next-look" onClick={() => {
            setIndex((index + 1) % looks.length); setFinishIndex(0); setFailed(false); setPlaying(false);
          }}>Next look <ChevronRight size={15} /></button>
        </div>
        <div className="film-inspector">
          <div className="film-tabs">{panels.map(item =>
            <button key={item} aria-pressed={panel === item} onClick={() => setPanel(item)}>{item}</button>
          )}</div>
          <div className="film-fact" aria-live="polite">
            {panel === 'Frame' && <span>{frame.material} · {frame.weightGrams} g</span>}
            {panel === 'Fit' && <span>{frame.dimensions.sizeLabel} · Lens {frame.dimensions.lensWidth} / bridge {frame.dimensions.bridge} mm</span>}
            {panel === 'Finish' && frame.colorways.map((cw, i) => <button key={cw.id}
              aria-pressed={finishIndex === i} onClick={() => setFinishIndex(i)}>
              <i style={{ background: cw.swatchGradient }} />{cw.name}</button>)}
          </div>
        </div>
        <div className="film-links">
          <button onClick={() => onTry(frame, finish)}>Try this frame <ArrowUpRight size={17} /></button>
          <a href="#collection">Shop collection ↓</a>
        </div>
      </div>
    </section>
  );
}
