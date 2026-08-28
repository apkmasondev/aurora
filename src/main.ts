import '@fontsource-variable/manrope';
import '@fontsource-variable/newsreader';
import './styles.css';
import { ChapterTracker } from './chapter-tracker';
import { chapterLabels, emissionFacts, energyFacts, type EmissionKey } from './data';
import { VideoLifecycle, type VideoId } from './video-lifecycle';

const requireElement = <T extends Element>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Brak elementu: ${selector}`);
  return element;
};

const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')];
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.chapter-nav a')];
const chapterLabel = requireElement<HTMLElement>('.chapter-label');
const videos = [...document.querySelectorAll<HTMLVideoElement>('.aurora-video')];
const lifecycle = new VideoLifecycle(videos);

const chapterTracker = new ChapterTracker();

const setChapter = (id: string): void => {
  if (!chapterTracker.change(id)) return;
  const label = chapterLabels.get(id);
  if (label) {
    const index = document.createElement('span');
    index.textContent = label[0];
    chapterLabel.replaceChildren(index, ` ${label[1]}`);
  }

  navLinks.forEach((link) => {
    const active = link.hash === `#${id}`;
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });

  const activeVideo: VideoId | null = id === 'borealis' || id === 'australis' ? id : null;
  lifecycle.setActive(activeVideo);
  document.documentElement.dataset.chapter = id;
};

const chapterObserver = new IntersectionObserver(
  (entries) => {
    const centered = entries.find((entry) => entry.isIntersecting);
    if (centered) setChapter(centered.target.id);
  },
  { rootMargin: '-46% 0px -46% 0px', threshold: 0 },
);
chapters.forEach((chapter) => chapterObserver.observe(chapter));

const warmObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const id = entry.target.id;
      if (id === 'borealis') {
        if (entry.isIntersecting) lifecycle.warm('borealis');
        else lifecycle.cool('borealis');
      }
      if (id === 'australis') {
        if (entry.isIntersecting) lifecycle.warm('australis');
        else lifecycle.cool('australis');
      }
    });
  },
  { rootMargin: '70% 0px', threshold: 0.01 },
);
chapters
  .filter((chapter) => chapter.id === 'borealis' || chapter.id === 'australis')
  .forEach((chapter) => warmObserver.observe(chapter));

const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const handleVisibilityChange = (): void => lifecycle.setVisibility(document.hidden);
const handleMotionChange = (event: MediaQueryListEvent): void => lifecycle.setReducedMotion(event.matches);

document.addEventListener('visibilitychange', handleVisibilityChange);
motionQuery.addEventListener('change', handleMotionChange);

const emissionStage = requireElement<HTMLElement>('.emission-stage');
const emissionFact = requireElement<HTMLElement>('.emission-fact');
const emissionButtons = [...document.querySelectorAll<HTMLButtonElement>('.emission-points button')];

const selectEmission = (key: EmissionKey): void => {
  const fact = emissionFacts[key];
  emissionStage.dataset.emission = key;
  emissionStage.style.setProperty('--active-color', fact.color);
  emissionButtons.forEach((button) => button.setAttribute('aria-checked', String(button.dataset.color === key)));
  document.querySelectorAll('.curtain').forEach((layer) => layer.classList.toggle('is-active', (layer as HTMLElement).dataset.layer === key));
  const index = document.createElement('p');
  const range = document.createElement('span');
  const copy = document.createElement('p');
  index.className = 'fact-index';
  range.textContent = fact.range;
  copy.className = 'fact-copy';
  copy.textContent = fact.copy;
  index.append(`${fact.formula} `, range);
  emissionFact.replaceChildren(index, copy);
};

emissionButtons.forEach((button, index) => {
  button.addEventListener('click', () => selectEmission(button.dataset.color as EmissionKey));
  button.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
    const next = emissionButtons[(index + direction + emissionButtons.length) % emissionButtons.length];
    next?.focus();
    if (next?.dataset.color) selectEmission(next.dataset.color as EmissionKey);
  });
});

const systemStage = requireElement<HTMLElement>('.system-stage');
const focusButtons = [...document.querySelectorAll<HTMLButtonElement>('.focus-control button')];
focusButtons.forEach((button) => {
  button.addEventListener('click', () => {
    systemStage.dataset.focus = button.dataset.focus ?? 'both';
    focusButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  });
});

const energyInput = requireElement<HTMLInputElement>('.energy-control input');
const systemFact = requireElement<HTMLElement>('.system-fact');
energyInput.addEventListener('input', () => {
  const fact = energyFacts[Number(energyInput.value) - 1];
  if (!fact) return;
  systemStage.style.setProperty('--energy', fact.energy);
  const heading = document.createElement('p');
  const label = document.createElement('span');
  const copy = document.createElement('p');
  label.textContent = fact.label;
  copy.textContent = fact.copy;
  heading.append('AKTYWNOŚĆ ', label);
  systemFact.replaceChildren(heading, copy);
});

if (import.meta.env.DEV) {
  Object.defineProperty(window, '__AURORA_DIAGNOSTICS__', {
    value: () => lifecycle.diagnostics(),
    writable: false,
  });
}

let destroyed = false;

const destroy = (): void => {
  if (destroyed) return;
  destroyed = true;
  chapterObserver.disconnect();
  warmObserver.disconnect();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  motionQuery.removeEventListener('change', handleMotionChange);
  lifecycle.destroy();
};

window.addEventListener('pagehide', (event) => {
  if (event.persisted) {
    lifecycle.setVisibility(true);
    return;
  }
  destroy();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) lifecycle.setVisibility(document.hidden);
});

const anchoredChapter = location.hash.slice(1);
setChapter(chapterLabels.has(anchoredChapter) ? anchoredChapter : 'borealis');

declare global {
  interface Window {
    __AURORA_DIAGNOSTICS__?: () => ReturnType<VideoLifecycle['diagnostics']>;
  }
}
