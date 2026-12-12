import React, { useLayoutEffect, useMemo, useRef } from 'react';

// shadcn may choose PascalCase or kebab-case, and JS or TS depending on components.json.
const modules = import.meta.glob('./components/**/{VaporType,vapor-type}.{js,jsx,ts,tsx}', { eager: true });
const official = Object.values(modules).find((entry) => entry.VaporType || entry.default);
const VaporType = official?.VaporType ?? official?.default;

export function VaporText({ text, className = '', secondary = false }) {
  const words = useMemo(() => [text], [text]);
  return (
    <span className={`vapor ${className}`}>
      {VaporType
        ? <VaporType words={words} align="start" color="currentColor" vaporColor="#b6f6db"
            condense={secondary ? 1.5 : 1.25} loop={false} startOnView interactive
            clickAdvance={false} area="self" spread={0.85} breath={0.75} recovery={0.95} />
        : <MistText text={text} secondary={secondary} />}
    </span>
  );
}

// Independent canvas effect for offline builds without the licensed component.
function MistText({ text, secondary }) {
  const label = useRef(null);
  const canvas = useRef(null);
  useLayoutEffect(() => {
    const node = label.current;
    const layer = canvas.current;
    const ctx = layer.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    if (!ctx || reduce.matches || !window.IntersectionObserver) return;

    let frame;
    let busy = false;
    let viewed = false;
    let pointer;
    function reset() {
      cancelAnimationFrame(frame);
      busy = false;
      node.style.removeProperty('mask-image');
      node.style.removeProperty('opacity');
      layer.width = layer.height = 0;
    }

    function animate(hover = false) {
      if (busy || reduce.matches) return;
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const w = Math.ceil(box.width);
      const h = Math.ceil(box.height);
      const em = parseFloat(style.fontSize);
      const pad = Math.ceil(em);
      if (!w || !h) return reset();
      const mist = sampleGlyphs(text, style, w, h, em);
      if (!mist.length) return reset();

      busy = true;
      const dpr = Math.min(devicePixelRatio, 1.5);
      layer.width = (w + 2 * pad) * dpr;
      layer.height = (h + 2 * pad) * dpr;
      Object.assign(layer.style, {
        left: -pad + 'px', top: -pad + 'px', width: w + 2 * pad + 'px', height: h + 2 * pad + 'px',
      });
      ctx.scale(dpr, dpr);
      ctx.translate(pad, pad);
      ctx.fillStyle = style.getPropertyValue('--accent').trim();
      const start = performance.now() + (!hover && secondary ? 165 : 0);
      const radius = Math.min(1.8, Math.max(.95, em / 80));
      const range = Math.min(w * .42, em * 1.65);
      node.style.opacity = '1';

      function draw(now) {
        const origin = pointer;
        const t = Math.max(0, (now - start) / (hover ? 1150 : 1370));
        if (t >= 1) return reset();
        const sweep = t * 1.6 - .30;
        // Leave real type in the document for selection, accessibility and crisp resting text.
        const wave = Math.sin(Math.PI * t) ** 2;
        node.style.maskImage = hover
          ? `radial-gradient(circle at ${origin}px 50%, rgba(0,0,0,${1 - wave}) 0%, #000 ${range}px)`
          : `linear-gradient(90deg, #000 ${(sweep - .28) * 100}%, transparent ${(sweep + .28) * 100}%)`;
        ctx.clearRect(-pad, -pad, w + pad * 2, h + pad * 2);
        for (const p of mist) {
          const phase = hover
            ? wave * Math.max(0, 1 - Math.abs(p.x - origin) / range)
            : Math.min(1, Math.max(0, (p.x / w - sweep + .3) / .6));
          if (phase <= 0 || phase >= 1) continue;
          const drift = phase * em;
          const curl = Math.sin(phase * 4 + p.flow);
          const x = p.x + drift * (.22 + curl * .28 + p.dx);
          const y = p.y - drift * (.53 + p.dy + .12 * curl);
          ctx.globalAlpha = Math.sin(Math.PI * phase) * .78;
          ctx.fillRect(x, y, radius, radius);
        }
        frame = requestAnimationFrame(draw);
      }
      draw(start);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        if (busy) reset();
        return;
      }
      if (!viewed) {
        viewed = true;
        animate();
      }
    }, { threshold: .04 });
    function blow(event) {
      if (event.pointerType !== 'mouse') return;
      pointer = event.clientX - node.getBoundingClientRect().left;
      animate(true);
    }
    node.style.opacity = '0';
    observer.observe(node);
    node.addEventListener('pointermove', blow);
    reduce.addEventListener('change', reset);
    window.addEventListener('resize', reset);
    return () => {
      reset();
      observer.disconnect();
      node.removeEventListener('pointermove', blow);
      reduce.removeEventListener('change', reset);
      window.removeEventListener('resize', reset);
    };
  }, [text, secondary]);

  return <span className="mist"><span ref={label}>{text}</span><canvas ref={canvas} aria-hidden="true" width="0" height="0" /></span>;
}

function sampleGlyphs(text, style, w, h, em) {
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.letterSpacing = style.letterSpacing;
  const metrics = ctx.measureText(text);
  ctx.fillText(text, 0, (h + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2, w);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const step = Math.max(1, Math.sqrt(w * h / 33000));
  const points = [];
  for (let i = 0; i < h; i += step) {
    for (let j = 0; j < w; j += step) {
      const x = j + Math.random() * step;
      const y = i + Math.random() * step;
      if (x >= w || y >= h || pixels[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] < 95) continue;
      points.push({ x, y, flow: (x * 3 + y * 5) / em,
        dx: (Math.random() - .5) * .55, dy: (Math.random() - .5) * .62 });
    }
  }
  return points;
}
