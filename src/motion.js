import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const motionAllowed = '(prefers-reduced-motion: no-preference)';
const out = 'power3.out';

function opening(root) {
  const hero = root.querySelector('.hero');
  const timeline = gsap.timeline({ defaults: { ease: out } });
  timeline.from(hero.querySelector('.hero-media'), { scale: 1.07, duration: 2.1 }, 0)
    .from(hero.querySelectorAll('.site-header, .hero-detail, .hero-bottom'),
      { opacity: 0, y: 14, duration: .75, stagger: .12, clearProps: 'opacity,transform' }, .1);

  const finish = () => timeline.progress(1);
  hero.addEventListener('focusin', finish, { once: true });
  return () => hero.removeEventListener('focusin', finish);
}

function revealCards(cards, context, remember = false) {
  if (!cards.length) return;
  const framesOf = (items) => items.flatMap((item) => Array.from(item.querySelectorAll('.reveal-frame')));
  const copyOf = (items) => items.flatMap((item) => Array.from(item.querySelectorAll('[data-reveal-copy]')));
  const frames = framesOf(cards);
  const copy = copyOf(cards);
  const initialMask = 'inset(0% 0% 100% 0%)';
  const openMask = 'inset(0% 0% 0% 0%)';

  gsap.set(cards, { y: 25 });
  if (frames.length) gsap.set(frames, { clipPath: initialMask });
  if (copy.length) gsap.set(copy, { y: 26, clipPath: 'inset(100% 0 0 0)' });

  context.add('reveal', (batch) => {
    const ordered = [...batch].sort((a, b) => cards.indexOf(a) - cards.indexOf(b));
    const revealedFrames = framesOf(ordered);
    const revealedCopy = copyOf(ordered);
    const timeline = gsap.timeline({
      onComplete: () => {
        if (remember) ordered.forEach((card) => { card.dataset.motionShown = 'true'; });
      },
    });
    timeline.to(ordered, { y: 0, duration: .65, stagger: .075, ease: out, clearProps: 'transform' }, 0);
    if (revealedFrames.length) timeline.to(revealedFrames, {
      clipPath: openMask, duration: .9, stagger: .075, ease: 'power3.out', clearProps: 'clipPath',
    }, 0);
    if (revealedCopy.length) timeline.to(revealedCopy, {
      y: 0, clipPath: openMask, duration: .92, stagger: .11, ease: out, clearProps: 'clipPath,transform',
    }, .34);
  });

  ScrollTrigger.batch(cards, {
    start: 'top 94%',
    once: true,
    interval: .13,
    batchMax: 4,
    onEnter: context.reveal,
  });
}

export function usePortfolioMotion(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const media = gsap.matchMedia(root);

    media.add(motionAllowed, (context) => {
      const cleanup = (window.scrollY < 12 && !window.location.hash) ? opening(root) : undefined;
      revealCards(Array.from(root.querySelectorAll('[data-section-card]')), context);
      return cleanup;
    });

    media.add(`${motionAllowed} and (min-width: 901px) and (pointer: fine)`, () => {
      const hero = root.querySelector('.hero');
      gsap.to(hero.querySelector('.hero-frame'), {
        yPercent: 18, scale: 1.04, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(hero.querySelector('h1'), {
        yPercent: -16, opacity: .16, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: '70% top', scrub: true },
      });
      root.querySelectorAll('[data-parallax] img').forEach((image) => {
        gsap.fromTo(image, { scale: 1.09, yPercent: -3.5 }, {
          scale: 1.09, yPercent: 3.5, ease: 'none',
          scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: .95 },
        });
      });
    });
    return () => media.revert();
  }, [rootRef]);
}

export function useArchiveMotion(gridRef, category, count) {
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const media = gsap.matchMedia(grid);
    media.add(motionAllowed, (context) => {
      revealCards(Array.from(grid.querySelectorAll('[data-archive-card]:not([data-motion-shown])')), context, true);
    });
    ScrollTrigger.refresh(true);
    return () => media.revert();
  }, [gridRef, category, count]);
}
