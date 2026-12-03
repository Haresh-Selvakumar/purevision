import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, ChevronRight, Pause, Play } from 'lucide-react';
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
  const hero = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const look = looks[index];
  const frame = EYEWEAR_CATALOG.find(item => item.id === look.frameId)!;
  const finish = frame.colorways[finishIndex];
  const poster = '/films/' + look.film + '.webp';

  useEffect(() => {
    const section = hero.current;
    if (!section) return;

    let animationFrame = 0;
    const updateColour = () => {
      animationFrame = 0;
      const distance = section.clientHeight * 0.55;
      const progress = Math.min(1, Math.max(0, window.scrollY / distance));
      section.style.setProperty('--film-wordmark-ivory', `${progress * 100}%`);
    };
    const scheduleUpdate = () => {
      if (!animationFrame) animationFrame = requestAnimationFrame(updateColour);
    };

    updateColour();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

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
    <section ref={hero} className="film-hero" aria-label="Featured eyewear">
      <img className="film-media" src={poster} alt="" fetchPriority="high" />
      {!failed && <video key={look.film} ref={video} className="film-media" muted loop playsInline
        aria-hidden="true" poster={poster} preload={wantsPlay ? 'metadata' : 'none'}
        src={'/films/' + look.film + '.mp4'} onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />}
      <div className="film-top">
        {!failed && <button className="film-control film-play" type="button"
          onClick={() => setWantsPlay(!playing)} aria-label={playing ? 'Pause film' : 'Play film'}>
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>}
      </div>
      <h1 className="film-wordmark"><span>DAYNERA</span></h1>
      <div className="film-console">
        <div className="film-inspector">
          <div className="film-look">
            <h2>{frame.name}</h2>
            <button className="film-control" type="button" onClick={() => {
              setIndex((index + 1) % looks.length);
              setFinishIndex(0);
              setFailed(false);
              setPlaying(false);
            }}>Next look <ChevronRight size={15} /></button>
          </div>
          <div className="film-tabs" role="group" aria-label="Frame details">{panels.map(item =>
            <button className="film-control" key={item} type="button"
              aria-pressed={panel === item} onClick={() => setPanel(item)}>{item}</button>
          )}</div>
          <div className="film-fact" aria-live="polite">
            {panel === 'Frame' && <span>{frame.material} · {frame.weightGrams} g</span>}
            {panel === 'Fit' && <span>{frame.dimensions.sizeLabel} · Lens {frame.dimensions.lensWidth} / bridge {frame.dimensions.bridge} mm</span>}
            {panel === 'Finish' && frame.colorways.map((cw, i) => <button className="film-control" key={cw.id} type="button"
              aria-pressed={finishIndex === i} onClick={() => setFinishIndex(i)}>
              <i aria-hidden="true" style={{ background: cw.swatchGradient }} />{cw.name}</button>)}
          </div>
        </div>
        <div className="film-links">
          <button className="film-control" type="button" onClick={() => onTry(frame, finish)}>Try this frame <ArrowUpRight size={16} /></button>
          <a className="film-control" href="#collection">Shop collection <ArrowDown size={15} /></a>
        </div>
      </div>
    </section>
  );
}
