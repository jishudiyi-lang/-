import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { artworkById, films, hero, profile, strengths } from './content.js';
import { usePortfolioMotion } from './motion.js';
import { SectionTitle } from './SectionTitle.jsx';
import { VaporText } from './VaporText.jsx';
import { Work } from './Work.jsx';
import './tailwind.css';
import './styles.css';

const navigation = [
  ['works', '精选项目'],
  ['films', '视频作品'],
  ['series', '场景系列'],
  ['archive', '作品图集'],
  ['about', '关于我'],
];

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="返回首页">
      <span className="brand-mark" aria-hidden="true">✳</span>
      <span>{profile.name || 'AI DESIGN'}<small>AI DESIGN PORTFOLIO</small></span>
    </a>
  );
}

function Showreel({ onOpen, onClose }) {
  const dialog = useRef(null);
  const [watching, setWatching] = useState(false);
  return <>
    <button className="reel-link hero-detail" type="button" aria-haspopup="dialog" aria-label="播放 20 秒静音作品混剪"
      onClick={() => {
        onOpen();
        setWatching(true);
        dialog.current.showModal();
      }}>
      <span className="reel-frames" aria-hidden="true">
        {[0, 2, 3].map((i) => <img key={i} src={films[i].poster} alt="" />)}
        <span className="play-icon">▶</span>
      </span>
      <span className="reel-caption"><span>播放混剪</span><span>SHOWREEL　00:20</span></span>
    </button>
    <dialog ref={dialog} className="project-dialog film-dialog reel-dialog" aria-label="作品混剪"
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current.close(); }}
      onClose={() => { setWatching(false); onClose(); }}>
      <div className="dialog-inner">
        <button type="button" className="dialog-close" aria-label="关闭混剪" onClick={() => dialog.current.close()}>×</button>
        <p className="eyebrow">SHOWREEL　/　00:20</p>
        <h3>作品混剪 <small>静音版</small></h3>
        {watching && <video src={hero.reel} poster={films[0].poster} autoPlay muted controls playsInline aria-label="作品混剪，静音版" />}
      </div>
    </dialog>
  </>;
}

function Hero() {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [watching, setWatching] = useState(false);
  const [paused, setPaused] = useState(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const element = video.current;
    let visible = false;
    const syncPlayback = () => {
      if (!visible || document.hidden || watching || (paused ?? preference.matches)) element.pause();
      else element.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', syncPlayback);
    preference.addEventListener('change', syncPlayback);
    return () => {
      preference.removeEventListener('change', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
      observer.disconnect();
    };
  }, [watching, paused]);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-frame" aria-hidden="true">
        <video ref={video} className="hero-media" muted loop playsInline preload="metadata"
          poster={hero.poster} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onError={() => setPlaying(false)}>
          <source src={hero.video} type="video/mp4" />
        </video>
        <div className="hero-shade" />
      </div>
      <header className="site-header shell">
        <Brand />
        <nav aria-label="主导航">
          {navigation.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        <a className="button button-outline header-contact" href="#contact">联系我 <span aria-hidden="true">↗</span></a>
      </header>
      <div className="hero-content shell">
        <p className="eyebrow hero-detail"><span className="signal" /> AI VISUAL DESIGNER <span className="eyebrow-line" /></p>
        <h1 id="hero-title" aria-label="無限進步，构建想象中的世界">
          <VaporText className="hero-primary" text="無限進步" />
          <VaporText className="hero-secondary" text="构建想象中的世界" secondary />
        </h1>
        <p className="hero-description hero-detail">AI 漫剧制作　/　产品短片　/　场景与角色设计</p>
        <div className="hero-actions hero-detail">
          <a className="button button-solid" href="#works">浏览作品 <span aria-hidden="true">↓</span></a>
          <a className="direct-link" href="#about">关于我 <span aria-hidden="true">↗</span></a>
        </div>
        <Showreel onOpen={() => setWatching(true)} onClose={() => setWatching(false)} />
      </div>
      <div className="hero-bottom shell">
        <a href="#works" className="scroll-link"><span aria-hidden="true">↓</span> 向下浏览</a>
        <div className="hero-credit">
          <span>天穹上空　/　动态场景</span>
          <button type="button" className="media-control" onClick={() => setPaused(playing)} aria-label={playing ? '暂停背景视频' : '播放背景视频'}>
            <span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section shell" id="about" aria-labelledby="about-title">
      <SectionTitle label="ABOUT" title="个人经历" id="about-title" />
      <div className="about-grid">
        <figure className="portrait" data-section-card>
          <div className="portrait-image reveal-frame" data-parallax>
            <img src={profile.portrait} alt="青绿色光效中的仙侠角色海报" loading="lazy" decoding="async" />
          </div>
          <figcaption>{profile.portraitCaption}</figcaption>
        </figure>
        <div className="about-copy" data-section-card>
          <p className="eyebrow">AI DESIGNER</p>
          <h3>{profile.name || 'AI 设计师'}</h3>
          <p className="bio">{profile.bio}</p>
          {profile.experience.length > 0 && (
            <ol className="experience">
              {profile.experience.map(({ period, title, description }) => (
                <li key={period + title}><span>{period}</span><div><strong>{title}</strong><p>{description}</p></div></li>
              ))}
            </ol>
          )}
          <a className="text-link" href={profile.email ? `mailto:${profile.email}` : '#contact'}>
            {profile.email || '联系我'} <span aria-hidden="true">↗</span>
          </a>
          <dl className="stats">
            {profile.stats.map(({ value, label }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Strengths() {
  return (
    <section className="section shell" id="strengths" aria-labelledby="strengths-title">
      <SectionTitle label="CAPABILITIES" title="创作能力" id="strengths-title" />
      <div className="strengths-grid">
        {strengths.map(({ theme, label, title, description, art, href, link }) => {
          const artwork = artworkById.get(art);
          return (
            <article className={`strength-card strength-${theme}`} key={title} data-section-card>
              <figure className="strength-art reveal-frame">
                <img src={artwork.thumb} alt={artwork.title} width={artwork.width} height={artwork.height} loading="lazy" decoding="async" />
              </figure>
              <div className="strength-copy" data-reveal-copy>
                <p className="eyebrow">{label}</p>
                <h3>{title}</h3>
                <p className="strength-description">{description}</p>
                <a className="text-link strength-link" href={href}>{link} <span aria-hidden="true">↗</span></a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <footer className="contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-center shell">
        <div className="contact-heading">
          <VaporText className="heading-type" text="CONTACT" />
          <h2 id="contact-title" aria-label="无限进步">
            <VaporText className="contact-headline" text="无限进步" secondary />
          </h2>
          <p className="contact-description heading-secondary">欢迎来信聊聊你的漫剧、场景或角色设计需求。</p>
        </div>
        <div className="contact-actions" data-section-card>
          {profile.email && <>
            <a className="button button-solid" href={`mailto:${profile.email}`}>{profile.email} <span aria-hidden="true">↗</span></a>
            <button className="button button-outline" type="button" onClick={copyEmail} aria-live="polite">{copied ? '邮箱已复制' : '复制邮箱'}</button>
          </>}
          {profile.phone && <a className="button button-outline" href={`tel:${profile.phone}`}>{profile.phone}</a>}
          {profile.wechat && <span>微信 {profile.wechat}</span>}
          {!profile.email && !profile.phone && !profile.wechat && <span>联系方式待补充</span>}
        </div>
      </div>
      <div className="contact-bottom shell">
        <Brand />
        <a className="scroll-link" href="#top"><span aria-hidden="true">↑</span> 返回顶部</a>
      </div>
    </footer>
  );
}

function App() {
  const page = useRef(null);
  usePortfolioMotion(page);
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return <div ref={page}><main><Hero /><Work /><About /><Strengths /></main><Contact /></div>;
}

createRoot(document.getElementById('root')).render(<App />);
