import { icon } from './icons';
import type { Frame } from './scene';

export function watch(
  container: HTMLElement,
  frames: Frame[],
  personalize: (root: HTMLElement) => void,
  back: () => void,
) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let playing = !reduced.matches;
  let ended = false;
  let timer: number | undefined;
  const button = (name: 'previous' | 'play' | 'next', label: string) =>
    `<button type="button" class="pg-${name}" aria-label="${label}">${icon(name)}</button>`;
  container.innerHTML = `<div class="pg-watch">
    <div class="pg-stage"><div role="status" aria-atomic="true" class="pg-caption"></div>
      <div class="pg-film" aria-hidden="true"></div><progress aria-label="Step" max="${frames.length}"></progress></div>
    <div class="pg-controls">
      ${button('previous', 'Previous step')}${button('play', 'Play')}${button('next', 'Next step')}
      <label class="pg-scrub"><span></span>${icon('down')}<select aria-label="Jump to step"></select></label>
    </div>
    <button type="button" class="pg-link pg-back">${icon('left')} Back to guide</button>
  </div>`;
  const get = <T extends HTMLElement>(sel: string) => container.querySelector(sel) as T;
  const select = get<HTMLSelectElement>('select');
  const play = get<HTMLButtonElement>('.pg-play');
  const previous = get<HTMLButtonElement>('.pg-previous');
  const next = get<HTMLButtonElement>('.pg-next');
  const film = get<HTMLElement>('.pg-film');
  const caption = get<HTMLElement>('.pg-caption');
  const label = get<HTMLElement>('.pg-scrub span');
  const position = get<HTMLProgressElement>('progress');
  select.append(...frames.map((frame, i) => new Option(`${i + 1}. ${frame.label}`, String(i))));
  function run() {
    clearTimeout(timer);
    play.innerHTML = icon(ended ? 'refresh' : playing ? 'pause' : 'play');
    play.setAttribute('aria-label', ended ? 'Replay' : playing ? 'Pause' : 'Play');
    if (playing) {
      timer = window.setTimeout(() => {
        if (index + 1 < frames.length) show(index + 1, true);
        else {
          ended = true;
          playing = false;
          run();
        }
      }, 3200);
    }
  }
  function show(i: number, auto = false) {
    const frame = frames[i];
    if (!frame) return;
    index = i;
    playing = auto;
    ended = !auto && index === frames.length - 1;
    select.value = String(i);
    previous.disabled = index === 0;
    next.disabled = index === frames.length - 1;
    label.textContent = `${i + 1} / ${frames.length} · ${frame.label}`;
    caption.innerHTML = `<h2>${frame.title}</h2><p>${frame.note}</p>`;
    film.innerHTML = `<div class="pg-still">${frame.art}</div>`;
    personalize(film);
    position.value = i + 1;
    run();
  }
  play.addEventListener('click', () => {
    if (ended) return show(0, true);
    playing = !playing;
    run();
  });
  const move = (i: number) => {
    const atEnd =
      (i === 0 && previous.matches(':focus')) || (i === frames.length - 1 && next.matches(':focus'));
    show(i);
    if (atEnd) play.focus({ preventScroll: true });
  };
  previous.addEventListener('click', () => move(index - 1));
  next.addEventListener('click', () => move(index + 1));
  select.addEventListener('change', () => move(Number(select.value)));
  get('.pg-back').addEventListener('click', back);
  const pause = () => {
    playing = false;
    run();
  };
  document.addEventListener('visibilitychange', pause);
  reduced.addEventListener?.('change', pause);
  show(0, playing);
  play.focus({ preventScroll: true });
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', pause);
    reduced.removeEventListener?.('change', pause);
  };
}
