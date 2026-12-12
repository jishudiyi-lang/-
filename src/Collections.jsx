import React, { useEffect, useRef, useState } from 'react';
import { films, series } from './content.js';
import { SectionTitle } from './SectionTitle.jsx';

function canPreview(event) {
  return event.pointerType === 'mouse' &&
    matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches &&
    !navigator.connection?.saveData;
}

function Clip({ src }) {
  const player = useRef(null);
  useEffect(() => {
    const element = player.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.pause();
    };
  }, []);
  return <video ref={player} src={src} className="clip" muted loop playsInline aria-hidden="true"
    onPlaying={(event) => { event.currentTarget.dataset.ready = 'true'; }} />;
}

export function Films() {
  const dialog = useRef(null);
  const [selected, select] = useState(null);
  const [failed, setFailed] = useState(false);
  const [hovered, setHovered] = useState(null);
  const delay = useRef(null);
  const film = films[selected];

  useEffect(() => () => clearTimeout(delay.current), []);
  function stopPreview() {
    clearTimeout(delay.current);
    setHovered(null);
  }

  function play(index) {
    stopPreview();
    setFailed(false);
    select(index);
    if (!dialog.current.open) dialog.current.showModal();
  }

  return (
    <section id="films" className="work-subsection" aria-labelledby="film-title">
      <SectionTitle label="FILMS" title="视频作品" id="film-title" description="产品短片与漫剧片段　/　5 部" />
      <div className="film-grid">
        {films.map(({ title, poster, category, duration, preview }, index) => (
          <button className="collection-card" type="button" key={title} data-section-card
            onPointerEnter={(event) => {
              if (canPreview(event)) delay.current = setTimeout(() => setHovered(index), 140);
            }}
            onPointerLeave={stopPreview} onPointerCancel={stopPreview}
            onClick={() => play(index)} aria-label={`播放${title}，时长 ${duration}`}>
            <span className="collection-image reveal-frame">
              <img src={poster} width="1280" height="720" alt="" loading="lazy" decoding="async" />
              {index === hovered && selected === null && <Clip src={preview} />}
              <span className="play-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6 3.8Q6 2 7.6 3L21 11Q22.5 12 21 13L7.6 21Q6 22 6 20Z" /></svg>
              </span>
              <span className="film-time">{duration}</span>
            </span>
            <span className="collection-info"><strong>{title}</strong><span>{category}</span></span>
          </button>
        ))}
      </div>
      <dialog className="project-dialog film-dialog" ref={dialog} aria-label="视频播放"
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
        onClose={() => select(null)}>
        {film && <div className="dialog-inner">
          <button type="button" className="dialog-close" aria-label="关闭视频" onClick={() => dialog.current.close()}>×</button>
          <p className="eyebrow">{film.category}</p>
          <h3 aria-live="polite">{film.title}</h3>
          <video key={film.src} controls autoPlay playsInline poster={film.poster}
            src={film.src} aria-label={film.title} onError={() => setFailed(true)} />
          {failed && <p role="alert">视频加载失败，请检查媒体文件。<a className="text-link" href={film.src}>单独打开视频 ↗</a></p>}
          <div className="artwork-toolbar">
            <p>{selected + 1} / {films.length}　{film.duration}</p>
            <div className="artwork-controls">
              <button type="button" onClick={() => play((selected + films.length - 1) % films.length)} aria-label="上一部">←</button>
              <button type="button" onClick={() => play((selected + 1) % films.length)} aria-label="下一部">→</button>
            </div>
          </div>
        </div>}
      </dialog>
    </section>
  );
}

export function SceneSeries({ open }) {
  const [peek, setPeek] = useState(null);
  function scrub(event, group) {
    if (!canPreview(event)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(.999, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const frame = Math.floor(fraction * group.previews.length);
    if (peek?.group !== group || peek.frame !== frame) setPeek({ group, frame });
  }

  return (
    <section id="series" className="work-subsection" aria-labelledby="series-title">
      <SectionTitle label="WORLDS" title="场景系列" id="series-title"
        description={`${series.length} 个故事　/　${series.reduce((sum, group) => sum + group.images.length, 0)} 张场景与设定`} />
      <div className="series-grid">
        {series.map((group) => {
          const active = peek?.group === group;
          const frame = active ? peek.frame : 0;
          const position = group.previews[frame].position;
          return (
          <button className="collection-card" type="button" key={group.title} data-section-card
            onPointerLeave={() => setPeek(null)}
            onClick={(event) => open(group.images, event?.detail ? position : 0, group)}
            aria-label={`查看${group.title}，共 ${group.images.length} 张`}>
            <span className="collection-image reveal-frame" onPointerMove={(event) => scrub(event, group)}>
              <img src={group.cover} alt="" width="960" height="540" loading="lazy" decoding="async" />
              {active && group.previews.slice(1).map(({ src }, i) => (
                <img src={src} key={src} className="scene-peek" data-active={i + 1 === frame}
                  decoding="async" alt="" width="960" height="540" />
              ))}
              {active && <span className="peek-info" aria-hidden="true">
                {group.images[position].title}
                <span>{group.previews.map(({ src }, i) => <i key={src} data-active={i === frame} />)}</span>
              </span>}
              <span className="series-open" aria-hidden="true">↗</span>
            </span>
            <span className="collection-info"><strong>{group.title}</strong><span>{group.images.length} 张设定</span></span>
          </button>
          );
        })}
      </div>
    </section>
  );
}
